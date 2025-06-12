"""
User and Account models for Modify platform.
Based on research of fashion marketplaces and competitor analysis.
"""
import uuid
from django.contrib.auth.models import AbstractUser
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator, RegexValidator
from django.db import models
from django.utils import timezone
from django.conf import settings

class User(AbstractUser):
    """
    Custom User model for Modify platform.
    Extended from Django's AbstractUser with additional fields.
    """
    USER_TYPE_CHOICES = [
        ('CLIENT', 'Client'),
        ('DESIGNER', 'Designer'),
        ('ADMIN', 'Admin'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    user_type = models.CharField(
        max_length=20, 
        choices=USER_TYPE_CHOICES, 
        default='CLIENT'
    )
    
    # Additional profile fields
    phone = models.CharField(
        max_length=20, 
        blank=True, 
        validators=[RegexValidator(
            regex=r'^\+?1?\d{9,15}$',
            message="Phone number must be entered in the format: '+999999999'. Up to 15 digits allowed."
        )]
    )
    birth_date = models.DateField(null=True, blank=True)
    
    # Privacy and verification
    is_verified = models.BooleanField(default=False)
    is_phone_verified = models.BooleanField(default=False)
    is_email_verified = models.BooleanField(default=False)
    
    # Account status
    is_active = models.BooleanField(default=True)
    is_premium = models.BooleanField(default=False)
    premium_expires_at = models.DateTimeField(null=True, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_active = models.DateTimeField(auto_now=True)
    
    # User preferences
    preferred_language = models.CharField(max_length=10, default='pt-br')
    preferred_currency = models.CharField(max_length=5, default='BRL')
    timezone = models.CharField(max_length=50, default='America/Sao_Paulo')
    
    # Marketing preferences
    email_notifications = models.BooleanField(default=True)
    sms_notifications = models.BooleanField(default=False)
    marketing_emails = models.BooleanField(default=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']
    
    class Meta:
        db_table = 'accounts_user'
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['user_type']),
            models.Index(fields=['created_at']),
            models.Index(fields=['is_active', 'user_type']),
        ]
    
    def __str__(self):
        return f"{self.email} ({self.get_user_type_display()})"
    
    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()
    
    def is_designer(self):
        return self.user_type == 'DESIGNER'
    
    def is_client(self):
        return self.user_type == 'CLIENT'


class Address(models.Model):
    """
    Address model for users with support for multiple addresses.
    """
    ADDRESS_TYPE_CHOICES = [
        ('HOME', 'Home'),
        ('WORK', 'Work'),
        ('BILLING', 'Billing'),
        ('SHIPPING', 'Shipping'),
        ('OTHER', 'Other'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='addresses')
    address_type = models.CharField(max_length=20, choices=ADDRESS_TYPE_CHOICES, default='HOME')
    
    # Address fields
    label = models.CharField(max_length=100, blank=True)  # "Casa", "Trabalho", etc.
    street_address = models.CharField(max_length=200)
    address_line_2 = models.CharField(max_length=200, blank=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=20)
    country = models.CharField(max_length=100, default='Brasil')
    
    # Additional fields
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    
    # Geolocation (for future delivery optimization)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['user', 'address_type', 'is_default']
        indexes = [
            models.Index(fields=['user', 'is_default']),
            models.Index(fields=['user', 'address_type']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.get_address_type_display()}"


class BodyMeasurements(models.Model):
    """
    Body measurements model for custom fitting.
    Prepared for integration with Aimirr or other measurement APIs.
    """
    MEASUREMENT_SOURCE_CHOICES = [
        ('MANUAL', 'Manual Input'),
        ('AIMIRR', 'Aimirr API'),
        ('PHOTO_SCAN', 'Photo Scanning'),
        ('PROFESSIONAL', 'Professional Tailor'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='body_measurements')
    
    # Source and metadata
    source = models.CharField(max_length=20, choices=MEASUREMENT_SOURCE_CHOICES, default='MANUAL')
    measurement_set_name = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)
    confidence_score = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)  # 0-100%
    
    # Core measurements (in cm)
    height = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    weight = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    
    # Torso measurements
    chest = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    waist = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    hips = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    bust = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)  # For women
    underbust = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    
    # Arm measurements
    shoulder_width = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    arm_length = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    bicep = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    forearm = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    wrist = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    
    # Leg measurements
    inseam = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    outseam = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    thigh = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    knee = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    calf = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    ankle = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    
    # Additional measurements for custom fitting
    neck = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    back_width = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    front_chest_width = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    sleeve_length = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    torso_length = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    
    # API integration fields
    external_id = models.CharField(max_length=100, blank=True)  # For Aimirr person ID
    raw_api_response = models.JSONField(null=True, blank=True)  # Store full API response
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_active']),
            models.Index(fields=['source']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.measurement_set_name or 'Measurements'}"


class DesignerProfile(models.Model):
    """
    Extended profile for designers with portfolio and professional info.
    """
    SPECIALIZATION_CHOICES = [
        ('WOMENS_CASUAL', "Women's Casual"),
        ('WOMENS_FORMAL', "Women's Formal"),
        ('WOMENS_EVENING', "Women's Evening"),
        ('MENS_CASUAL', "Men's Casual"),
        ('MENS_FORMAL', "Men's Formal"),
        ('MENS_SUITS', "Men's Suits"),
        ('UNISEX', 'Unisex'),
        ('CHILDREN', 'Children'),
        ('PLUS_SIZE', 'Plus Size'),
        ('MATERNITY', 'Maternity'),
        ('ACCESSORIES', 'Accessories'),
        ('FOOTWEAR', 'Footwear'),
        ('BAGS', 'Bags'),
        ('JEWELRY', 'Jewelry'),
        ('UPCYCLING', 'Upcycling/Sustainable'),
        ('CUSTOM_TAILORING', 'Custom Tailoring'),
        ('WEDDING', 'Wedding & Bridal'),
    ]
    
    EXPERIENCE_CHOICES = [
        ('BEGINNER', '0-2 years'),
        ('INTERMEDIATE', '3-5 years'),
        ('EXPERIENCED', '6-10 years'),
        ('EXPERT', '10+ years'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='designer_profile')
    
    # Professional information
    brand_name = models.CharField(max_length=100, blank=True)
    bio = models.TextField(max_length=1000, blank=True)
    specializations = models.JSONField(default=list)  # List of specialization choices
    experience_level = models.CharField(max_length=20, choices=EXPERIENCE_CHOICES)
    years_of_experience = models.PositiveIntegerField(default=0)
    
    # Professional credentials
    education = models.CharField(max_length=200, blank=True)
    certifications = models.JSONField(default=list)  # List of certifications
    awards = models.JSONField(default=list)  # List of awards/recognitions
    
    # Business information
    business_registration = models.CharField(max_length=100, blank=True)  # CNPJ, etc.
    tax_id = models.CharField(max_length=50, blank=True)
    
    # Portfolio and media
    profile_image = models.ImageField(upload_to='designers/profiles/', null=True, blank=True)
    portfolio_images = models.JSONField(default=list)  # List of image URLs
    website_url = models.URLField(blank=True)
    instagram_handle = models.CharField(max_length=50, blank=True)
    
    # Pricing and availability
    min_price_range = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    max_price_range = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    accepts_custom_orders = models.BooleanField(default=True)
    accepts_upcycling = models.BooleanField(default=False)
    lead_time_days = models.PositiveIntegerField(default=14)  # Average completion time
    
    # Platform metrics
    total_orders = models.PositiveIntegerField(default=0)
    completed_orders = models.PositiveIntegerField(default=0)
    average_rating = models.DecimalField(max_digits=3, decimal_places=2, default=0.00)
    total_reviews = models.PositiveIntegerField(default=0)
    
    # Status
    is_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_accepting_orders = models.BooleanField(default=True)
    verification_date = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['is_active', 'is_verified']),
            models.Index(fields=['average_rating']),
            models.Index(fields=['total_orders']),
            models.Index(fields=['is_accepting_orders']),
        ]
    
    def __str__(self):
        return f"{self.brand_name or self.user.full_name} - Designer"
    
    def update_rating(self):
        """Update average rating based on reviews"""
        from orders.models import DesignerReview  # Import here to avoid circular imports
        
        reviews = DesignerReview.objects.filter(designer=self)
        if reviews.exists():
            avg_rating = reviews.aggregate(
                avg=models.Avg('rating')
            )['avg']
            self.average_rating = round(avg_rating, 2)
            self.total_reviews = reviews.count()
            self.save()


class DesignerPortfolio(models.Model):
    """
    Portfolio items for designers showcasing their work.
    """
    ITEM_TYPE_CHOICES = [
        ('PHOTO', 'Photo'),
        ('VIDEO', 'Video'),
        ('DESIGN_SKETCH', 'Design Sketch'),
        ('BEFORE_AFTER', 'Before/After'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    designer = models.ForeignKey(DesignerProfile, on_delete=models.CASCADE, related_name='portfolio_items')
    
    title = models.CharField(max_length=200)
    description = models.TextField(max_length=500, blank=True)
    item_type = models.CharField(max_length=20, choices=ITEM_TYPE_CHOICES, default='PHOTO')
    
    # Media fields
    image = models.ImageField(upload_to='portfolio/', null=True, blank=True)
    video_url = models.URLField(blank=True)
    
    # Metadata
    category = models.CharField(max_length=50, blank=True)  # e.g., "Evening Dress", "Upcycling"
    tags = models.JSONField(default=list)  # List of tags for filtering
    is_featured = models.BooleanField(default=False)
    order = models.PositiveIntegerField(default=0)  # For ordering in portfolio
    
    # Engagement metrics
    views_count = models.PositiveIntegerField(default=0)
    likes_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-is_featured', 'order', '-created_at']
        indexes = [
            models.Index(fields=['designer', 'is_featured']),
            models.Index(fields=['item_type']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.designer.brand_name or self.designer.user.full_name} - {self.title}"


class SocialProfile(models.Model):
    """
    Social media profiles for users and designers.
    """
    PLATFORM_CHOICES = [
        ('INSTAGRAM', 'Instagram'),
        ('FACEBOOK', 'Facebook'),
        ('TIKTOK', 'TikTok'),
        ('YOUTUBE', 'YouTube'),
        ('PINTEREST', 'Pinterest'),
        ('LINKEDIN', 'LinkedIn'),
        ('WEBSITE', 'Personal Website'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='social_profiles')
    
    platform = models.CharField(max_length=20, choices=PLATFORM_CHOICES)
    username = models.CharField(max_length=100)
    url = models.URLField()
    is_verified = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['user', 'platform']
    
    def __str__(self):
        return f"{self.user.email} - {self.get_platform_display()}"
