"""
Communication models for Modify platform.
Based on research of fashion marketplaces and competitor analysis.
Includes real-time chat, notifications, and messaging system.
"""
import uuid
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.conf import settings
from django.utils import timezone


class Conversation(models.Model):
    """
    Conversation between users (customer-designer or customer-admin).
    """
    CONVERSATION_TYPE_CHOICES = [
        ('ORDER_RELATED', 'Order Related'),
        ('CUSTOM_REQUEST', 'Custom Request'),
        ('SUPPORT', 'Customer Support'),
        ('DISPUTE', 'Dispute Resolution'),
        ('GENERAL', 'General Inquiry'),
    ]
    
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('ARCHIVED', 'Archived'),
        ('CLOSED', 'Closed'),
        ('PENDING_RESPONSE', 'Pending Response'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Participants
    participants = models.ManyToManyField(settings.AUTH_USER_MODEL, related_name='conversations')
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_conversations')
    
    # Conversation details
    conversation_type = models.CharField(max_length=20, choices=CONVERSATION_TYPE_CHOICES, default='GENERAL')
    subject = models.CharField(max_length=200, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')
    
    # Related objects
    related_order = models.ForeignKey('orders.Order', on_delete=models.SET_NULL, null=True, blank=True, related_name='conversations')
    related_product = models.ForeignKey('products.Product', on_delete=models.SET_NULL, null=True, blank=True, related_name='conversations')
    related_dispute = models.ForeignKey('orders.Dispute', on_delete=models.SET_NULL, null=True, blank=True, related_name='conversations')
    
    # Metadata
    is_priority = models.BooleanField(default=False)
    tags = models.JSONField(default=list)  # For categorization
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_message_at = models.DateTimeField(null=True, blank=True)
    
    # Archive/close information
    archived_at = models.DateTimeField(null=True, blank=True)
    archived_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='archived_conversations'
    )
    
    class Meta:
        ordering = ['-last_message_at', '-created_at']
        indexes = [
            models.Index(fields=['created_by', 'status']),
            models.Index(fields=['conversation_type', 'status']),
            models.Index(fields=['related_order']),
            models.Index(fields=['last_message_at']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"Conversation: {self.subject or f'{self.get_conversation_type_display()}'}"
    
    @property
    def other_participant(self):
        """Get the other participant in a two-person conversation"""
        participants = self.participants.all()
        if len(participants) == 2:
            return participants.exclude(id=self.created_by.id).first()
        return None
    
    def get_unread_count(self, user):
        """Get unread message count for a specific user"""
        return self.messages.filter(
            read_by_users__user=user,
            read_by_users__read_at__isnull=True
        ).count()


class Message(models.Model):
    """
    Individual messages within conversations.
    """
    MESSAGE_TYPE_CHOICES = [
        ('TEXT', 'Text Message'),
        ('IMAGE', 'Image'),
        ('FILE', 'File Attachment'),
        ('SYSTEM', 'System Message'),
        ('ORDER_UPDATE', 'Order Update'),
        ('PAYMENT_UPDATE', 'Payment Update'),
        ('PRODUCTION_UPDATE', 'Production Update'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_messages')
    
    # Message content
    message_type = models.CharField(max_length=20, choices=MESSAGE_TYPE_CHOICES, default='TEXT')
    content = models.TextField(max_length=2000, blank=True)
    
    # File attachments
    attachment = models.FileField(upload_to='messages/attachments/', null=True, blank=True)
    attachment_filename = models.CharField(max_length=200, blank=True)
    attachment_size = models.PositiveIntegerField(null=True, blank=True)  # in bytes
    
    # System message metadata
    system_data = models.JSONField(default=dict)  # For system-generated messages
    
    # Message status
    is_edited = models.BooleanField(default=False)
    edited_at = models.DateTimeField(null=True, blank=True)
    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(null=True, blank=True)
    
    # Reply functionality
    reply_to = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True, related_name='replies')
    
    # Timestamps
    sent_at = models.DateTimeField(auto_now_add=True, db_index=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['sent_at']
        indexes = [
            models.Index(fields=['conversation', 'sent_at']),
            models.Index(fields=['sender']),
            models.Index(fields=['message_type']),
            models.Index(fields=['sent_at']),
        ]
    
    def __str__(self):
        content_preview = self.content[:50] + "..." if len(self.content) > 50 else self.content
        return f"Message from {self.sender.full_name}: {content_preview}"
    
    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Update conversation's last_message_at
        self.conversation.last_message_at = self.sent_at
        self.conversation.save(update_fields=['last_message_at'])


class MessageRead(models.Model):
    """
    Track read status of messages by users.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    message = models.ForeignKey(Message, on_delete=models.CASCADE, related_name='read_by_users')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='read_messages')
    
    read_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['message', 'user']
        indexes = [
            models.Index(fields=['user', 'read_at']),
            models.Index(fields=['message']),
        ]
    
    def __str__(self):
        status = "Read" if self.read_at else "Unread"
        return f"{self.message} - {self.user.full_name} ({status})"


class Notification(models.Model):
    """
    System notifications for users.
    """
    NOTIFICATION_TYPE_CHOICES = [
        ('ORDER_PLACED', 'Order Placed'),
        ('ORDER_ACCEPTED', 'Order Accepted'),
        ('ORDER_CANCELLED', 'Order Cancelled'),
        ('PAYMENT_RECEIVED', 'Payment Received'),
        ('PAYMENT_RELEASED', 'Payment Released'),
        ('PRODUCTION_STARTED', 'Production Started'),
        ('PRODUCTION_UPDATE', 'Production Update'),
        ('ORDER_SHIPPED', 'Order Shipped'),
        ('ORDER_DELIVERED', 'Order Delivered'),
        ('ORDER_COMPLETED', 'Order Completed'),
        ('NEW_MESSAGE', 'New Message'),
        ('NEW_REVIEW', 'New Review'),
        ('DISPUTE_OPENED', 'Dispute Opened'),
        ('DISPUTE_RESOLVED', 'Dispute Resolved'),
        ('PRODUCT_BACK_IN_STOCK', 'Product Back in Stock'),
        ('PRODUCT_ON_SALE', 'Product on Sale'),
        ('DESIGNER_VERIFICATION', 'Designer Verification'),
        ('ACCOUNT_UPDATE', 'Account Update'),
        ('SYSTEM_ANNOUNCEMENT', 'System Announcement'),
        ('PROMOTION', 'Promotion'),
    ]
    
    PRIORITY_CHOICES = [
        ('LOW', 'Low'),
        ('NORMAL', 'Normal'),
        ('HIGH', 'High'),
        ('URGENT', 'Urgent'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    
    # Notification content
    notification_type = models.CharField(max_length=30, choices=NOTIFICATION_TYPE_CHOICES)
    title = models.CharField(max_length=200)
    message = models.TextField(max_length=500)
    
    # Rich content
    action_url = models.URLField(blank=True)  # Where to go when clicked
    action_text = models.CharField(max_length=100, blank=True)  # Button text
    image_url = models.URLField(blank=True)
    
    # Related objects
    related_order = models.ForeignKey('orders.Order', on_delete=models.SET_NULL, null=True, blank=True)
    related_product = models.ForeignKey('products.Product', on_delete=models.SET_NULL, null=True, blank=True)
    related_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='caused_notifications')
    
    # Metadata
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='NORMAL')
    data = models.JSONField(default=dict)  # Additional structured data
    
    # Status
    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)
    is_clicked = models.BooleanField(default=False)
    clicked_at = models.DateTimeField(null=True, blank=True)
    
    # Delivery tracking
    email_sent = models.BooleanField(default=False)
    email_sent_at = models.DateTimeField(null=True, blank=True)
    push_sent = models.BooleanField(default=False)
    push_sent_at = models.DateTimeField(null=True, blank=True)
    sms_sent = models.BooleanField(default=False)
    sms_sent_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['recipient', 'is_read']),
            models.Index(fields=['notification_type']),
            models.Index(fields=['priority']),
            models.Index(fields=['created_at']),
            models.Index(fields=['related_order']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.recipient.full_name}"
    
    def mark_as_read(self):
        """Mark notification as read"""
        if not self.is_read:
            self.is_read = True
            self.read_at = timezone.now()
            self.save(update_fields=['is_read', 'read_at'])
    
    def mark_as_clicked(self):
        """Mark notification as clicked"""
        if not self.is_clicked:
            self.is_clicked = True
            self.clicked_at = timezone.now()
            self.save(update_fields=['is_clicked', 'clicked_at'])
            if not self.is_read:
                self.mark_as_read()


class Newsletter(models.Model):
    """
    Newsletter management for marketing communications.
    """
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('SCHEDULED', 'Scheduled'),
        ('SENDING', 'Sending'),
        ('SENT', 'Sent'),
        ('CANCELLED', 'Cancelled'),
    ]
    
    AUDIENCE_TYPE_CHOICES = [
        ('ALL_USERS', 'All Users'),
        ('CUSTOMERS_ONLY', 'Customers Only'),
        ('DESIGNERS_ONLY', 'Designers Only'),
        ('PREMIUM_USERS', 'Premium Users'),
        ('CUSTOM_SEGMENT', 'Custom Segment'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Newsletter content
    subject = models.CharField(max_length=200)
    preview_text = models.CharField(max_length=150, blank=True)
    html_content = models.TextField()
    text_content = models.TextField(blank=True)
    
    # Targeting
    audience_type = models.CharField(max_length=20, choices=AUDIENCE_TYPE_CHOICES, default='ALL_USERS')
    custom_audience_filter = models.JSONField(default=dict)  # Custom filtering criteria
    
    # Campaign information
    campaign_name = models.CharField(max_length=200, blank=True)
    tags = models.JSONField(default=list)
    
    # Scheduling
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    scheduled_at = models.DateTimeField(null=True, blank=True)
    sent_at = models.DateTimeField(null=True, blank=True)
    
    # Analytics
    total_recipients = models.PositiveIntegerField(default=0)
    total_sent = models.PositiveIntegerField(default=0)
    total_delivered = models.PositiveIntegerField(default=0)
    total_opened = models.PositiveIntegerField(default=0)
    total_clicked = models.PositiveIntegerField(default=0)
    total_unsubscribed = models.PositiveIntegerField(default=0)
    
    # Creator info
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_newsletters')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['audience_type']),
            models.Index(fields=['scheduled_at']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"Newsletter: {self.subject}"
    
    @property
    def open_rate(self):
        """Calculate email open rate"""
        if self.total_delivered > 0:
            return (self.total_opened / self.total_delivered) * 100
        return 0
    
    @property
    def click_rate(self):
        """Calculate email click rate"""
        if self.total_delivered > 0:
            return (self.total_clicked / self.total_delivered) * 100
        return 0


class NewsletterRecipient(models.Model):
    """
    Track individual newsletter recipients and their interactions.
    """
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('SENT', 'Sent'),
        ('DELIVERED', 'Delivered'),
        ('OPENED', 'Opened'),
        ('CLICKED', 'Clicked'),
        ('BOUNCED', 'Bounced'),
        ('FAILED', 'Failed'),
        ('UNSUBSCRIBED', 'Unsubscribed'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    newsletter = models.ForeignKey(Newsletter, on_delete=models.CASCADE, related_name='recipients')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='newsletter_recipients')
    
    # Status tracking
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    
    # Engagement tracking
    sent_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    opened_at = models.DateTimeField(null=True, blank=True)
    first_clicked_at = models.DateTimeField(null=True, blank=True)
    unsubscribed_at = models.DateTimeField(null=True, blank=True)
    
    # Email service provider data
    email_service_id = models.CharField(max_length=100, blank=True)
    bounce_reason = models.CharField(max_length=200, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['newsletter', 'user']
        indexes = [
            models.Index(fields=['newsletter', 'status']),
            models.Index(fields=['user']),
            models.Index(fields=['sent_at']),
        ]
    
    def __str__(self):
        return f"{self.newsletter.subject} - {self.user.email} ({self.status})"


class EmailTemplate(models.Model):
    """
    Reusable email templates for system emails.
    """
    TEMPLATE_TYPE_CHOICES = [
        ('WELCOME', 'Welcome Email'),
        ('ORDER_CONFIRMATION', 'Order Confirmation'),
        ('ORDER_UPDATE', 'Order Update'),
        ('PAYMENT_CONFIRMATION', 'Payment Confirmation'),
        ('SHIPPING_NOTIFICATION', 'Shipping Notification'),
        ('DELIVERY_CONFIRMATION', 'Delivery Confirmation'),
        ('REVIEW_REQUEST', 'Review Request'),
        ('PASSWORD_RESET', 'Password Reset'),
        ('EMAIL_VERIFICATION', 'Email Verification'),
        ('NEWSLETTER', 'Newsletter Template'),
        ('PROMOTIONAL', 'Promotional Email'),
        ('SYSTEM_NOTIFICATION', 'System Notification'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    
    # Template identification
    name = models.CharField(max_length=200)
    template_type = models.CharField(max_length=30, choices=TEMPLATE_TYPE_CHOICES)
    description = models.TextField(max_length=500, blank=True)
    
    # Template content
    subject_template = models.CharField(max_length=200)
    html_template = models.TextField()
    text_template = models.TextField(blank=True)
    
    # Template variables documentation
    available_variables = models.JSONField(default=list)  # List of available template variables
    
    # Metadata
    is_active = models.BooleanField(default=True)
    is_system_template = models.BooleanField(default=False)  # System templates cannot be deleted
    version = models.PositiveIntegerField(default=1)
    
    # Usage tracking
    usage_count = models.PositiveIntegerField(default=0)
    
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='created_email_templates')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['template_type', 'name']
        indexes = [
            models.Index(fields=['template_type', 'is_active']),
            models.Index(fields=['is_system_template']),
        ]
    
    def __str__(self):
        return f"{self.name} ({self.get_template_type_display()})"


class UserCommunicationPreferences(models.Model):
    """
    User preferences for different types of communications.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='communication_preferences')
    
    # Email preferences
    email_order_updates = models.BooleanField(default=True)
    email_production_updates = models.BooleanField(default=True)
    email_payment_updates = models.BooleanField(default=True)
    email_shipping_updates = models.BooleanField(default=True)
    email_new_messages = models.BooleanField(default=True)
    email_newsletter = models.BooleanField(default=True)
    email_promotions = models.BooleanField(default=True)
    email_system_announcements = models.BooleanField(default=True)
    
    # SMS preferences
    sms_order_updates = models.BooleanField(default=False)
    sms_shipping_updates = models.BooleanField(default=False)
    sms_urgent_only = models.BooleanField(default=True)
    
    # Push notification preferences
    push_order_updates = models.BooleanField(default=True)
    push_new_messages = models.BooleanField(default=True)
    push_promotions = models.BooleanField(default=False)
    
    # In-app notification preferences
    inapp_all_notifications = models.BooleanField(default=True)
    inapp_sound_enabled = models.BooleanField(default=True)
    
    # Marketing preferences
    marketing_emails = models.BooleanField(default=True)
    marketing_sms = models.BooleanField(default=False)
    marketing_personalized = models.BooleanField(default=True)
    
    # Frequency preferences
    digest_frequency = models.CharField(
        max_length=20,
        choices=[
            ('IMMEDIATE', 'Immediate'),
            ('DAILY', 'Daily Digest'),
            ('WEEKLY', 'Weekly Digest'),
            ('NEVER', 'Never'),
        ],
        default='IMMEDIATE'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = "User Communication Preferences"
        verbose_name_plural = "User Communication Preferences"
    
    def __str__(self):
        return f"Communication Preferences - {self.user.full_name}"


class CommunicationLog(models.Model):
    """
    Log all communications sent to users for auditing and debugging.
    """
    COMMUNICATION_TYPE_CHOICES = [
        ('EMAIL', 'Email'),
        ('SMS', 'SMS'),
        ('PUSH', 'Push Notification'),
        ('IN_APP', 'In-App Notification'),
        ('WEBHOOK', 'Webhook'),
    ]
    
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('SENT', 'Sent'),
        ('DELIVERED', 'Delivered'),
        ('FAILED', 'Failed'),
        ('BOUNCED', 'Bounced'),
        ('REJECTED', 'Rejected'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='communication_logs')
    
    # Communication details
    communication_type = models.CharField(max_length=20, choices=COMMUNICATION_TYPE_CHOICES)
    recipient_address = models.CharField(max_length=200)  # email, phone, device token, etc.
    subject = models.CharField(max_length=200, blank=True)
    content_preview = models.CharField(max_length=200, blank=True)
    
    # Related objects
    related_notification = models.ForeignKey(Notification, on_delete=models.SET_NULL, null=True, blank=True)
    related_newsletter = models.ForeignKey(Newsletter, on_delete=models.SET_NULL, null=True, blank=True)
    related_template = models.ForeignKey(EmailTemplate, on_delete=models.SET_NULL, null=True, blank=True)
    
    # Status and tracking
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    external_id = models.CharField(max_length=200, blank=True)  # ID from email service, SMS provider, etc.
    
    # Error handling
    error_message = models.TextField(blank=True)
    retry_count = models.PositiveIntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    sent_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    failed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'communication_type']),
            models.Index(fields=['status']),
            models.Index(fields=['created_at']),
            models.Index(fields=['sent_at']),
        ]
    
    def __str__(self):
        return f"{self.get_communication_type_display()} to {self.user.full_name} - {self.status}"
