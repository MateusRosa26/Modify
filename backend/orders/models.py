"""
Order models for Modify platform.
Based on research of fashion marketplaces and competitor analysis.
Includes escrow payment system and production tracking.
"""
import uuid
from decimal import Decimal
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.conf import settings
from django.utils import timezone


class Cart(models.Model):
    """
    Shopping cart for users.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='cart')
    
    # Session tracking for guest users
    session_key = models.CharField(max_length=50, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['session_key']),
        ]
    
    def __str__(self):
        return f"Cart for {self.user.email if self.user else self.session_key}"
    
    @property
    def total_items(self):
        """Get total number of items in cart"""
        return sum(item.quantity for item in self.items.all())
    
    @property
    def subtotal(self):
        """Calculate cart subtotal"""
        return sum(item.total_price for item in self.items.all())
    
    @property
    def estimated_shipping(self):
        """Calculate estimated shipping cost"""
        # This would implement shipping calculation logic
        return Decimal('0.00')
    
    @property
    def total(self):
        """Calculate cart total including shipping"""
        return self.subtotal + self.estimated_shipping


class CartItem(models.Model):
    """
    Individual items in shopping cart.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey('products.Product', on_delete=models.CASCADE)
    
    # Product variation selection
    selected_variations = models.JSONField(default=dict)  # {"size": "M", "color": "red"}
    
    # Customization
    customization_requests = models.JSONField(default=dict)  # Custom modifications
    custom_measurements = models.ForeignKey(
        'accounts.BodyMeasurements',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    
    # Quantity and pricing
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)  # Price at time of adding to cart
    customization_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    
    # Special instructions
    special_instructions = models.TextField(max_length=500, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['cart', 'product', 'selected_variations']
        indexes = [
            models.Index(fields=['cart']),
            models.Index(fields=['product']),
        ]
    
    def __str__(self):
        return f"{self.product.name} x{self.quantity}"
    
    @property
    def total_price(self):
        """Calculate total price for this cart item"""
        return (self.unit_price + self.customization_fee) * self.quantity


class Order(models.Model):
    """
    Main Order model with escrow payment and production tracking.
    """
    ORDER_STATUS_CHOICES = [
        ('PENDING', 'Pending Payment'),
        ('PAYMENT_PROCESSING', 'Processing Payment'),
        ('PAYMENT_CONFIRMED', 'Payment Confirmed'),
        ('ACCEPTED', 'Accepted by Designer'),
        ('IN_PRODUCTION', 'In Production'),
        ('QUALITY_CHECK', 'Quality Check'),
        ('READY_TO_SHIP', 'Ready to Ship'),
        ('SHIPPED', 'Shipped'),
        ('DELIVERED', 'Delivered'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
        ('REFUNDED', 'Refunded'),
        ('DISPUTED', 'Disputed'),
    ]
    
    ORDER_TYPE_CHOICES = [
        ('REGULAR', 'Regular Order'),
        ('CUSTOM', 'Custom Order'),
        ('UPCYCLING', 'Upcycling Project'),
        ('MADE_TO_MEASURE', 'Made to Measure'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order_number = models.CharField(max_length=20, unique=True, blank=True)
    
    # Customer and designer
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders')
    designer = models.ForeignKey('accounts.DesignerProfile', on_delete=models.CASCADE, related_name='received_orders')
    
    # Order details
    order_type = models.CharField(max_length=20, choices=ORDER_TYPE_CHOICES, default='REGULAR')
    status = models.CharField(max_length=20, choices=ORDER_STATUS_CHOICES, default='PENDING')
    
    # Pricing
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    shipping_cost = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    customization_fees = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    tax_amount = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Platform fees (calculated from settings)
    platform_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    designer_payout = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Addresses
    shipping_address = models.JSONField()  # Full address object
    billing_address = models.JSONField()   # Full address object
    
    # Delivery information
    estimated_delivery_date = models.DateField(null=True, blank=True)
    actual_delivery_date = models.DateField(null=True, blank=True)
    
    # Order notes and communication
    customer_notes = models.TextField(max_length=1000, blank=True)
    designer_notes = models.TextField(max_length=1000, blank=True)
    internal_notes = models.TextField(max_length=1000, blank=True)  # Admin notes
    
    # Tracking
    tracking_number = models.CharField(max_length=100, blank=True)
    shipping_carrier = models.CharField(max_length=50, blank=True)
    
    # Important dates
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    shipped_at = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    # Escrow and dispute management
    escrow_released = models.BooleanField(default=False)
    can_be_cancelled = models.BooleanField(default=True)
    auto_complete_date = models.DateTimeField(null=True, blank=True)  # Auto-complete after delivery
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['customer', 'status']),
            models.Index(fields=['designer', 'status']),
            models.Index(fields=['order_number']),
            models.Index(fields=['created_at']),
            models.Index(fields=['status']),
        ]
    
    def save(self, *args, **kwargs):
        if not self.order_number:
            # Generate order number: MOD-YYYYMMDD-XXXX
            from django.utils import timezone
            today = timezone.now().strftime('%Y%m%d')
            last_order = Order.objects.filter(
                order_number__startswith=f'MOD-{today}'
            ).order_by('-order_number').first()
            
            if last_order:
                last_num = int(last_order.order_number.split('-')[-1])
                new_num = last_num + 1
            else:
                new_num = 1
            
            self.order_number = f'MOD-{today}-{new_num:04d}'
        
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"Order {self.order_number} - {self.customer.full_name}"
    
    @property
    def is_custom_order(self):
        """Check if this is a custom/made-to-measure order"""
        return self.order_type in ['CUSTOM', 'UPCYCLING', 'MADE_TO_MEASURE']
    
    @property
    def days_since_created(self):
        """Get number of days since order was created"""
        return (timezone.now() - self.created_at).days
    
    def can_be_reviewed(self):
        """Check if order can be reviewed by customer"""
        return self.status in ['DELIVERED', 'COMPLETED']


class OrderItem(models.Model):
    """
    Individual items within an order.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey('products.Product', on_delete=models.CASCADE)
    
    # Product details at time of order (for historical accuracy)
    product_name = models.CharField(max_length=200)
    product_sku = models.CharField(max_length=50, blank=True)
    
    # Variation and customization
    selected_variations = models.JSONField(default=dict)
    customization_requests = models.JSONField(default=dict)
    custom_measurements = models.ForeignKey(
        'accounts.BodyMeasurements',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    
    # Pricing
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    customization_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    
    # Production tracking
    production_status = models.CharField(max_length=20, default='PENDING')
    production_started_at = models.DateTimeField(null=True, blank=True)
    production_completed_at = models.DateTimeField(null=True, blank=True)
    
    # Special instructions
    special_instructions = models.TextField(max_length=500, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['order']),
            models.Index(fields=['product']),
            models.Index(fields=['production_status']),
        ]
    
    def __str__(self):
        return f"{self.product_name} x{self.quantity} (Order {self.order.order_number})"
    
    @property
    def total_price(self):
        """Calculate total price for this order item"""
        return (self.unit_price + self.customization_fee) * self.quantity


class EscrowPayment(models.Model):
    """
    Escrow payment system to protect both customers and designers.
    Based on the 30/40/30 payment schedule from MODIFY_SETTINGS.
    """
    PAYMENT_STAGE_CHOICES = [
        ('INITIAL', 'Initial Payment (30%)'),
        ('PRODUCTION', 'Production Start (40%)'),
        ('COMPLETION', 'Completion (30%)'),
    ]
    
    PAYMENT_STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('PROCESSING', 'Processing'),
        ('HELD_IN_ESCROW', 'Held in Escrow'),
        ('RELEASED_TO_DESIGNER', 'Released to Designer'),
        ('REFUNDED', 'Refunded'),
        ('DISPUTED', 'Disputed'),
        ('FAILED', 'Failed'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='escrow_payments')
    
    # Payment stage
    payment_stage = models.CharField(max_length=20, choices=PAYMENT_STAGE_CHOICES)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Status tracking
    status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='PENDING')
    
    # Payment gateway integration
    payment_intent_id = models.CharField(max_length=100, blank=True)  # Stripe/payment gateway ID
    transaction_id = models.CharField(max_length=100, blank=True)
    payment_method = models.CharField(max_length=50, blank=True)  # card, pix, boleto
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)
    held_until = models.DateTimeField(null=True, blank=True)  # When funds are held until
    released_at = models.DateTimeField(null=True, blank=True)
    
    # Notes
    notes = models.TextField(max_length=500, blank=True)
    
    class Meta:
        unique_together = ['order', 'payment_stage']
        ordering = ['payment_stage', 'created_at']
        indexes = [
            models.Index(fields=['order', 'status']),
            models.Index(fields=['status']),
            models.Index(fields=['payment_stage']),
        ]
    
    def __str__(self):
        return f"Escrow {self.get_payment_stage_display()} - Order {self.order.order_number}"


class ProductionTracker(models.Model):
    """
    Production tracking system for custom orders.
    Based on the production stages from MODIFY_SETTINGS.
    """
    PRODUCTION_STAGE_CHOICES = [
        ('DESIGN_APPROVAL', 'Design Approval'),
        ('MATERIAL_SOURCING', 'Material Sourcing'),
        ('PATTERN_CREATION', 'Pattern Creation'),
        ('CUTTING', 'Cutting'),
        ('SEWING', 'Sewing'),
        ('FITTING', 'Fitting'),
        ('FINISHING', 'Finishing'),
        ('QUALITY_CONTROL', 'Quality Control'),
        ('PACKAGING', 'Packaging'),
    ]
    
    STAGE_STATUS_CHOICES = [
        ('NOT_STARTED', 'Not Started'),
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
        ('ON_HOLD', 'On Hold'),
        ('REQUIRES_APPROVAL', 'Requires Approval'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='production_stages')
    order_item = models.ForeignKey(OrderItem, on_delete=models.CASCADE, related_name='production_stages')
    
    # Stage information
    stage = models.CharField(max_length=30, choices=PRODUCTION_STAGE_CHOICES)
    status = models.CharField(max_length=20, choices=STAGE_STATUS_CHOICES, default='NOT_STARTED')
    order_index = models.PositiveIntegerField(default=0)  # Order of stages
    
    # Timing
    estimated_start_date = models.DateField(null=True, blank=True)
    estimated_completion_date = models.DateField(null=True, blank=True)
    actual_start_date = models.DateField(null=True, blank=True)
    actual_completion_date = models.DateField(null=True, blank=True)
    
    # Progress and notes
    progress_percentage = models.PositiveIntegerField(
        default=0,
        validators=[MaxValueValidator(100)]
    )
    designer_notes = models.TextField(max_length=500, blank=True)
    customer_visible_notes = models.TextField(max_length=300, blank=True)
    
    # Media attachments (progress photos, etc.)
    attachments = models.JSONField(default=list)  # List of image/video URLs
    
    # Approval system
    requires_customer_approval = models.BooleanField(default=False)
    customer_approved = models.BooleanField(null=True, blank=True)
    customer_approval_notes = models.TextField(max_length=300, blank=True)
    approved_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['order_item', 'stage']
        ordering = ['order_item', 'order_index']
        indexes = [
            models.Index(fields=['order', 'status']),
            models.Index(fields=['order_item', 'status']),
            models.Index(fields=['stage', 'status']),
        ]
    
    def __str__(self):
        return f"{self.get_stage_display()} - {self.order.order_number}"


class Shipment(models.Model):
    """
    Shipment tracking for orders.
    """
    SHIPMENT_STATUS_CHOICES = [
        ('PREPARING', 'Preparing for Shipment'),
        ('PICKED_UP', 'Picked Up'),
        ('IN_TRANSIT', 'In Transit'),
        ('OUT_FOR_DELIVERY', 'Out for Delivery'),
        ('DELIVERED', 'Delivered'),
        ('DELIVERY_ATTEMPTED', 'Delivery Attempted'),
        ('RETURNED', 'Returned'),
        ('LOST', 'Lost'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='shipment')
    
    # Shipping details
    tracking_number = models.CharField(max_length=100, unique=True)
    carrier = models.CharField(max_length=50)  # Correios, DHL, etc.
    service_type = models.CharField(max_length=50, blank=True)  # Express, Standard, etc.
    
    # Status and timing
    status = models.CharField(max_length=20, choices=SHIPMENT_STATUS_CHOICES, default='PREPARING')
    shipped_at = models.DateTimeField(null=True, blank=True)
    estimated_delivery = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    
    # Addresses
    pickup_address = models.JSONField()
    delivery_address = models.JSONField()
    
    # Package details
    weight = models.DecimalField(max_digits=8, decimal_places=3, null=True, blank=True)  # kg
    dimensions = models.JSONField(default=dict)  # {"length": 30, "width": 20, "height": 10}
    
    # Costs
    shipping_cost = models.DecimalField(max_digits=8, decimal_places=2)
    insurance_value = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    
    # Tracking events
    tracking_events = models.JSONField(default=list)  # List of tracking updates
    last_tracking_update = models.DateTimeField(null=True, blank=True)
    
    # Delivery confirmation
    delivery_signature = models.CharField(max_length=200, blank=True)
    delivery_photo_url = models.URLField(blank=True)
    delivery_notes = models.TextField(max_length=300, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['tracking_number']),
            models.Index(fields=['order']),
            models.Index(fields=['status']),
            models.Index(fields=['carrier']),
        ]
    
    def __str__(self):
        return f"Shipment {self.tracking_number} - Order {self.order.order_number}"


class DesignerReview(models.Model):
    """
    Reviews for designers based on completed orders.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='designer_review')
    designer = models.ForeignKey('accounts.DesignerProfile', on_delete=models.CASCADE, related_name='reviews')
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='given_designer_reviews')
    
    # Review content
    rating = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    title = models.CharField(max_length=200, blank=True)
    content = models.TextField(max_length=1000)
    
    # Detailed ratings
    communication_rating = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    quality_rating = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    timeliness_rating = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    value_rating = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    
    # Recommendations
    would_recommend = models.BooleanField()
    would_order_again = models.BooleanField()
    
    # Review metadata
    is_verified = models.BooleanField(default=True)  # Always verified since tied to order
    is_featured = models.BooleanField(default=False)
    helpful_votes = models.PositiveIntegerField(default=0)
    
    # Moderation
    is_approved = models.BooleanField(default=False)
    moderated_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['designer', 'is_approved']),
            models.Index(fields=['customer']),
            models.Index(fields=['rating']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"Review for {self.designer.brand_name} - {self.rating}★"


class OrderStatusHistory(models.Model):
    """
    Track all status changes for orders.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='status_history')
    
    # Status change details
    from_status = models.CharField(max_length=20, blank=True)
    to_status = models.CharField(max_length=20)
    
    # Who made the change
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    change_reason = models.CharField(max_length=300, blank=True)
    
    # Automatic vs manual
    is_automatic = models.BooleanField(default=False)
    
    # Additional context
    metadata = models.JSONField(default=dict)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['order', 'created_at']),
            models.Index(fields=['to_status']),
        ]
    
    def __str__(self):
        return f"Order {self.order.order_number}: {self.from_status} → {self.to_status}"


class Dispute(models.Model):
    """
    Dispute resolution system for orders.
    """
    DISPUTE_TYPE_CHOICES = [
        ('QUALITY_ISSUE', 'Quality Issue'),
        ('NOT_AS_DESCRIBED', 'Not as Described'),
        ('LATE_DELIVERY', 'Late Delivery'),
        ('NOT_DELIVERED', 'Not Delivered'),
        ('DAMAGED_IN_SHIPPING', 'Damaged in Shipping'),
        ('CUSTOM_FIT_ISSUE', 'Custom Fit Issue'),
        ('COMMUNICATION_ISSUE', 'Communication Issue'),
        ('OTHER', 'Other'),
    ]
    
    DISPUTE_STATUS_CHOICES = [
        ('OPEN', 'Open'),
        ('UNDER_REVIEW', 'Under Review'),
        ('WAITING_CUSTOMER', 'Waiting for Customer'),
        ('WAITING_DESIGNER', 'Waiting for Designer'),
        ('RESOLVED', 'Resolved'),
        ('ESCALATED', 'Escalated'),
        ('CLOSED', 'Closed'),
    ]
    
    RESOLUTION_TYPE_CHOICES = [
        ('FULL_REFUND', 'Full Refund'),
        ('PARTIAL_REFUND', 'Partial Refund'),
        ('REPLACEMENT', 'Replacement'),
        ('STORE_CREDIT', 'Store Credit'),
        ('ALTERATION', 'Alteration/Fix'),
        ('NO_RESOLUTION', 'No Resolution'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    dispute_number = models.CharField(max_length=20, unique=True, blank=True)
    
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='disputes')
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='customer_disputes')
    designer = models.ForeignKey('accounts.DesignerProfile', on_delete=models.CASCADE, related_name='designer_disputes')
    
    # Dispute details
    dispute_type = models.CharField(max_length=30, choices=DISPUTE_TYPE_CHOICES)
    title = models.CharField(max_length=200)
    description = models.TextField(max_length=2000)
    
    # Status and resolution
    status = models.CharField(max_length=20, choices=DISPUTE_STATUS_CHOICES, default='OPEN')
    resolution_type = models.CharField(max_length=20, choices=RESOLUTION_TYPE_CHOICES, blank=True)
    resolution_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    resolution_notes = models.TextField(max_length=1000, blank=True)
    
    # Evidence and attachments
    evidence_files = models.JSONField(default=list)  # List of file URLs
    
    # Assignment
    assigned_mediator = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_disputes'
    )
    
    # Important dates
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    closed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['order']),
            models.Index(fields=['customer']),
            models.Index(fields=['designer']),
            models.Index(fields=['status']),
            models.Index(fields=['dispute_type']),
        ]
    
    def save(self, *args, **kwargs):
        if not self.dispute_number:
            # Generate dispute number: DSP-YYYYMMDD-XXXX
            today = timezone.now().strftime('%Y%m%d')
            last_dispute = Dispute.objects.filter(
                dispute_number__startswith=f'DSP-{today}'
            ).order_by('-dispute_number').first()
            
            if last_dispute:
                last_num = int(last_dispute.dispute_number.split('-')[-1])
                new_num = last_num + 1
            else:
                new_num = 1
            
            self.dispute_number = f'DSP-{today}-{new_num:04d}'
        
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"Dispute {self.dispute_number} - {self.title}"
