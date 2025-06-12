"""
Product models for Modify platform.
Based on research of fashion marketplaces and competitor analysis.
Includes customization, upcycling, and sustainable fashion features.
"""
import uuid
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.conf import settings
from django.utils.text import slugify


class Category(models.Model):
    """
    Product categories with hierarchical structure.
    """
    CATEGORY_TYPE_CHOICES = [
        ('CLOTHING', 'Clothing'),
        ('ACCESSORIES', 'Accessories'),
        ('FOOTWEAR', 'Footwear'),
        ('BAGS', 'Bags'),
        ('JEWELRY', 'Jewelry'),
        ('HOME', 'Home & Living'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=100, unique=True, blank=True)
    description = models.TextField(max_length=500, blank=True)
    
    # Hierarchical structure
    parent = models.ForeignKey('self', null=True, blank=True, on_delete=models.CASCADE, related_name='children')
    category_type = models.CharField(max_length=20, choices=CATEGORY_TYPE_CHOICES)
    
    # Metadata
    image = models.ImageField(upload_to='categories/', null=True, blank=True)
    icon = models.CharField(max_length=50, blank=True)  # For UI icons
    sort_order = models.PositiveIntegerField(default=0)
    
    # Status
    is_active = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    
    # Size configuration for this category
    has_sizes = models.BooleanField(default=True)
    size_chart = models.JSONField(default=dict)  # Custom size mappings
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = "Categories"
        ordering = ['sort_order', 'name']
        indexes = [
            models.Index(fields=['parent', 'is_active']),
            models.Index(fields=['category_type', 'is_active']),
            models.Index(fields=['is_featured']),
        ]
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
    
    def __str__(self):
        if self.parent:
            return f"{self.parent.name} > {self.name}"
        return self.name
    
    @property
    def full_path(self):
        """Get full category path for breadcrumbs"""
        path = [self.name]
        parent = self.parent
        while parent:
            path.insert(0, parent.name)
            parent = parent.parent
        return " > ".join(path)


class Material(models.Model):
    """
    Materials used in products for sustainability tracking.
    """
    SUSTAINABILITY_RATING_CHOICES = [
        ('EXCELLENT', 'Excellent'),
        ('GOOD', 'Good'),
        ('FAIR', 'Fair'),
        ('POOR', 'Poor'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(max_length=500, blank=True)
    
    # Sustainability metrics
    is_sustainable = models.BooleanField(default=False)
    is_recycled = models.BooleanField(default=False)
    is_organic = models.BooleanField(default=False)
    sustainability_rating = models.CharField(max_length=20, choices=SUSTAINABILITY_RATING_CHOICES, blank=True)
    carbon_footprint = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)  # kg CO2
    
    # Care instructions
    care_instructions = models.JSONField(default=list)  # ["Machine wash cold", "Do not bleach"]
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return self.name


class Brand(models.Model):
    """
    Brands for products (can be designer brands or external brands).
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=100, unique=True, blank=True)
    description = models.TextField(max_length=1000, blank=True)
    
    # Brand information
    logo = models.ImageField(upload_to='brands/', null=True, blank=True)
    website_url = models.URLField(blank=True)
    country_of_origin = models.CharField(max_length=100, blank=True)
    
    # Sustainability
    is_sustainable_brand = models.BooleanField(default=False)
    sustainability_certifications = models.JSONField(default=list)
    
    # Status
    is_active = models.BooleanField(default=True)
    is_verified = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['name']
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
    
    def __str__(self):
        return self.name


class Product(models.Model):
    """
    Main Product model with customization and upcycling features.
    """
    PRODUCT_TYPE_CHOICES = [
        ('READY_TO_WEAR', 'Ready to Wear'),
        ('MADE_TO_ORDER', 'Made to Order'),
        ('CUSTOM_DESIGN', 'Custom Design'),
        ('UPCYCLING', 'Upcycling'),
        ('VINTAGE', 'Vintage'),
        ('PATTERN', 'Sewing Pattern'),
    ]
    
    CONDITION_CHOICES = [
        ('NEW', 'New'),
        ('LIKE_NEW', 'Like New'),
        ('GOOD', 'Good'),
        ('FAIR', 'Fair'),
        ('VINTAGE', 'Vintage'),
    ]
    
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('ACTIVE', 'Active'),
        ('SOLD_OUT', 'Sold Out'),
        ('DISCONTINUED', 'Discontinued'),
        ('ARCHIVED', 'Archived'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    sku = models.CharField(max_length=50, unique=True, blank=True)
    
    # Basic information
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    description = models.TextField(max_length=2000)
    short_description = models.CharField(max_length=300, blank=True)
    
    # Relationships
    designer = models.ForeignKey('accounts.DesignerProfile', on_delete=models.CASCADE, related_name='products')
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='products')
    brand = models.ForeignKey(Brand, on_delete=models.SET_NULL, null=True, blank=True, related_name='products')
    materials = models.ManyToManyField(Material, through='ProductMaterial', related_name='products')
    
    # Product type and condition
    product_type = models.CharField(max_length=20, choices=PRODUCT_TYPE_CHOICES, default='READY_TO_WEAR')
    condition = models.CharField(max_length=20, choices=CONDITION_CHOICES, default='NEW')
    
    # Pricing
    base_price = models.DecimalField(max_digits=10, decimal_places=2)
    sale_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    cost_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)  # For designers
    
    # Customization options
    allows_customization = models.BooleanField(default=False)
    customization_options = models.JSONField(default=dict)  # {"colors": ["red", "blue"], "sizes": ["S", "M"]}
    customization_lead_time = models.PositiveIntegerField(default=14)  # Days
    customization_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    
    # Upcycling specific
    is_upcycled = models.BooleanField(default=False)
    original_item_description = models.TextField(max_length=500, blank=True)
    upcycling_story = models.TextField(max_length=1000, blank=True)
    before_images = models.JSONField(default=list)  # List of image URLs
    
    # Measurements and sizing
    is_made_to_measure = models.BooleanField(default=False)
    standard_sizes_available = models.JSONField(default=list)  # ["XS", "S", "M"]
    size_chart = models.JSONField(default=dict)  # Size measurements
    fit_notes = models.TextField(max_length=500, blank=True)
    
    # Inventory and logistics
    stock_quantity = models.PositiveIntegerField(default=0)
    track_inventory = models.BooleanField(default=True)
    weight = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)  # in kg
    
    # Production and shipping
    production_time = models.PositiveIntegerField(default=7)  # Days to produce
    shipping_time = models.PositiveIntegerField(default=3)  # Days to ship
    shipping_cost = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    free_shipping_threshold = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    
    # SEO and marketing
    meta_title = models.CharField(max_length=200, blank=True)
    meta_description = models.CharField(max_length=300, blank=True)
    keywords = models.JSONField(default=list)  # SEO keywords
    
    # Status and visibility
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    is_featured = models.BooleanField(default=False)
    is_digital = models.BooleanField(default=False)  # For patterns
    
    # Analytics
    views_count = models.PositiveIntegerField(default=0)
    sales_count = models.PositiveIntegerField(default=0)
    favorites_count = models.PositiveIntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['designer', 'status']),
            models.Index(fields=['category', 'status']),
            models.Index(fields=['product_type', 'status']),
            models.Index(fields=['is_featured', 'status']),
            models.Index(fields=['created_at']),
            models.Index(fields=['published_at']),
        ]
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(f"{self.name}-{str(self.id)[:8]}")
        if not self.sku:
            self.sku = f"MOD-{str(self.id)[:8]}".upper()
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.name} by {self.designer.brand_name or self.designer.user.full_name}"
    
    @property
    def current_price(self):
        """Get current selling price (sale price if available, otherwise base price)"""
        return self.sale_price if self.sale_price else self.base_price
    
    @property
    def discount_percentage(self):
        """Calculate discount percentage if on sale"""
        if self.sale_price and self.sale_price < self.base_price:
            return round(((self.base_price - self.sale_price) / self.base_price) * 100)
        return 0
    
    @property
    def is_available(self):
        """Check if product is available for purchase"""
        return (self.status == 'ACTIVE' and 
                (not self.track_inventory or self.stock_quantity > 0))
    
    @property
    def total_production_time(self):
        """Get total time from order to shipping"""
        return self.production_time + self.shipping_time


class ProductImage(models.Model):
    """
    Product images with ordering and metadata.
    """
    IMAGE_TYPE_CHOICES = [
        ('MAIN', 'Main Product Image'),
        ('GALLERY', 'Gallery Image'),
        ('DETAIL', 'Detail Shot'),
        ('MODEL', 'Model Wearing'),
        ('FLAT_LAY', 'Flat Lay'),
        ('BEFORE', 'Before Upcycling'),
        ('PROCESS', 'Making Process'),
        ('SIZE_CHART', 'Size Chart'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    
    image = models.ImageField(upload_to='products/')
    image_type = models.CharField(max_length=20, choices=IMAGE_TYPE_CHOICES, default='GALLERY')
    alt_text = models.CharField(max_length=200, blank=True)
    caption = models.CharField(max_length=300, blank=True)
    
    # Ordering and display
    order = models.PositiveIntegerField(default=0)
    is_primary = models.BooleanField(default=False)
    
    # Metadata
    width = models.PositiveIntegerField(null=True, blank=True)
    height = models.PositiveIntegerField(null=True, blank=True)
    file_size = models.PositiveIntegerField(null=True, blank=True)  # in bytes
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['order', 'created_at']
        indexes = [
            models.Index(fields=['product', 'image_type']),
            models.Index(fields=['product', 'is_primary']),
        ]
    
    def __str__(self):
        return f"{self.product.name} - {self.get_image_type_display()}"


class ProductMaterial(models.Model):
    """
    Through model for Product-Material relationship with additional info.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    material = models.ForeignKey(Material, on_delete=models.CASCADE)
    
    percentage = models.DecimalField(max_digits=5, decimal_places=2)  # Percentage of this material
    is_primary = models.BooleanField(default=False)  # Main material
    
    class Meta:
        unique_together = ['product', 'material']
    
    def __str__(self):
        return f"{self.product.name} - {self.material.name} ({self.percentage}%)"


class ProductVariation(models.Model):
    """
    Product variations (color, size, etc.) with individual pricing and inventory.
    """
    VARIATION_TYPE_CHOICES = [
        ('COLOR', 'Color'),
        ('SIZE', 'Size'),
        ('MATERIAL', 'Material'),
        ('STYLE', 'Style'),
        ('CUSTOM', 'Custom Option'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='variations')
    
    # Variation details
    variation_type = models.CharField(max_length=20, choices=VARIATION_TYPE_CHOICES)
    name = models.CharField(max_length=100)  # "Red", "Medium", "Cotton"
    value = models.CharField(max_length=100)  # Color code, size chart, etc.
    
    # Pricing and inventory
    price_adjustment = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    stock_quantity = models.PositiveIntegerField(default=0)
    sku_suffix = models.CharField(max_length=20, blank=True)
    
    # Metadata
    is_default = models.BooleanField(default=False)
    is_available = models.BooleanField(default=True)
    sort_order = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['product', 'variation_type', 'name']
        ordering = ['variation_type', 'sort_order', 'name']
        indexes = [
            models.Index(fields=['product', 'variation_type']),
            models.Index(fields=['product', 'is_available']),
        ]
    
    def __str__(self):
        return f"{self.product.name} - {self.get_variation_type_display()}: {self.name}"
    
    @property
    def final_price(self):
        """Calculate final price with adjustment"""
        return self.product.current_price + self.price_adjustment
    
    @property
    def full_sku(self):
        """Get full SKU including suffix"""
        if self.sku_suffix:
            return f"{self.product.sku}-{self.sku_suffix}"
        return self.product.sku


class ProductTag(models.Model):
    """
    Tags for products to improve searchability and organization.
    """
    TAG_TYPE_CHOICES = [
        ('STYLE', 'Style'),
        ('OCCASION', 'Occasion'),
        ('SEASON', 'Season'),
        ('TREND', 'Trend'),
        ('SUSTAINABILITY', 'Sustainability'),
        ('FEATURE', 'Feature'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=50, unique=True)
    slug = models.SlugField(max_length=50, unique=True, blank=True)
    tag_type = models.CharField(max_length=20, choices=TAG_TYPE_CHOICES, default='STYLE')
    description = models.CharField(max_length=200, blank=True)
    
    # Display
    color = models.CharField(max_length=7, blank=True)  # Hex color for UI
    is_featured = models.BooleanField(default=False)
    
    # Usage tracking
    usage_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['tag_type', 'name']
        indexes = [
            models.Index(fields=['tag_type', 'is_featured']),
            models.Index(fields=['usage_count']),
        ]
    
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.name} ({self.get_tag_type_display()})"


class ProductTagRelation(models.Model):
    """
    Many-to-many relationship between Products and Tags.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='tag_relations')
    tag = models.ForeignKey(ProductTag, on_delete=models.CASCADE, related_name='product_relations')
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['product', 'tag']
    
    def __str__(self):
        return f"{self.product.name} - {self.tag.name}"


class ProductReview(models.Model):
    """
    Product reviews and ratings.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='product_reviews')
    order = models.ForeignKey('orders.Order', on_delete=models.SET_NULL, null=True, blank=True)
    
    # Review content
    title = models.CharField(max_length=200, blank=True)
    content = models.TextField(max_length=1000)
    rating = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    
    # Detailed ratings
    quality_rating = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)], null=True, blank=True
    )
    fit_rating = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)], null=True, blank=True
    )
    value_rating = models.PositiveIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)], null=True, blank=True
    )
    
    # Review metadata
    is_verified_purchase = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False)
    helpful_votes = models.PositiveIntegerField(default=0)
    
    # Moderation
    is_approved = models.BooleanField(default=False)
    moderated_at = models.DateTimeField(null=True, blank=True)
    moderated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='moderated_reviews'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['product', 'user', 'order']
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['product', 'is_approved']),
            models.Index(fields=['user']),
            models.Index(fields=['rating']),
            models.Index(fields=['is_verified_purchase']),
        ]
    
    def __str__(self):
        return f"{self.product.name} - {self.rating}★ by {self.user.full_name}"


class WishList(models.Model):
    """
    User wishlists for products.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='wishlists')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='wishlisted_by')
    
    # Additional wishlist features
    notes = models.CharField(max_length=300, blank=True)
    priority = models.PositiveIntegerField(default=1)  # 1-5 priority
    size_preference = models.CharField(max_length=20, blank=True)
    color_preference = models.CharField(max_length=50, blank=True)
    
    # Notifications
    notify_on_sale = models.BooleanField(default=True)
    notify_on_restock = models.BooleanField(default=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['user', 'product']
        ordering = ['-priority', '-created_at']
        indexes = [
            models.Index(fields=['user', 'priority']),
            models.Index(fields=['product']),
        ]
    
    def __str__(self):
        return f"{self.user.full_name} - {self.product.name}"


class ProductAnalytics(models.Model):
    """
    Analytics tracking for products.
    """
    INTERACTION_TYPE_CHOICES = [
        ('VIEW', 'Product View'),
        ('FAVORITE', 'Added to Favorites'),
        ('CART_ADD', 'Added to Cart'),
        ('CART_REMOVE', 'Removed from Cart'),
        ('PURCHASE', 'Purchase'),
        ('SHARE', 'Shared'),
        ('REVIEW', 'Reviewed'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='analytics')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    
    interaction_type = models.CharField(max_length=20, choices=INTERACTION_TYPE_CHOICES)
    
    # Session and tracking data
    session_id = models.CharField(max_length=100, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=300, blank=True)
    referrer = models.URLField(blank=True)
    
    # Additional data
    metadata = models.JSONField(default=dict)  # Additional tracking data
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['product', 'interaction_type']),
            models.Index(fields=['user', 'interaction_type']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.product.name} - {self.get_interaction_type_display()}"
