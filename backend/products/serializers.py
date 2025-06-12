from rest_framework import serializers
from decimal import Decimal
from django.db.models import Avg, Min
from .models import (
    Category, Subcategory, Material, Color, Size, Product,
    ProductImage, ProductMaterial, ProductVariant, ProductReview,
    Wishlist, ProductView, Tag, ProductTag, UpcyclingProject,
    SustainabilityMetric
)


class CategorySerializer(serializers.ModelSerializer):
    """Serializer para Category"""
    subcategories = serializers.StringRelatedField(many=True, read_only=True)
    product_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = [
            'id', 'name', 'description', 'image', 'icon',
            'is_active', 'sort_order', 'subcategories', 
            'product_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class SubcategorySerializer(serializers.ModelSerializer):
    """Serializer para Subcategory"""
    category_name = serializers.CharField(source='category.name', read_only=True)
    product_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Subcategory
        fields = [
            'id', 'category', 'category_name', 'name', 'description',
            'image', 'is_active', 'sort_order', 'product_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class MaterialSerializer(serializers.ModelSerializer):
    """Serializer para Material"""
    class Meta:
        model = Material
        fields = [
            'id', 'name', 'description', 'sustainability_score',
            'care_instructions', 'is_sustainable', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ColorSerializer(serializers.ModelSerializer):
    """Serializer para Color"""
    class Meta:
        model = Color
        fields = ['id', 'name', 'hex_code', 'is_active']
        read_only_fields = ['id']


class SizeSerializer(serializers.ModelSerializer):
    """Serializer para Size"""
    class Meta:
        model = Size
        fields = [
            'id', 'category', 'name', 'code', 'measurements',
            'sort_order', 'is_active'
        ]
        read_only_fields = ['id']


class TagSerializer(serializers.ModelSerializer):
    """Serializer para Tag"""
    class Meta:
        model = Tag
        fields = ['id', 'name', 'color', 'is_active']
        read_only_fields = ['id']


class ProductImageSerializer(serializers.ModelSerializer):
    """Serializer para ProductImage"""
    class Meta:
        model = ProductImage
        fields = [
            'id', 'product', 'image', 'alt_text', 'is_primary',
            'sort_order', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class ProductMaterialSerializer(serializers.ModelSerializer):
    """Serializer para ProductMaterial"""
    material = MaterialSerializer(read_only=True)
    material_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = ProductMaterial
        fields = ['id', 'product', 'material', 'material_id', 'percentage']
        read_only_fields = ['id']


class ProductVariantSerializer(serializers.ModelSerializer):
    """Serializer para ProductVariant"""
    color = ColorSerializer(read_only=True)
    size = SizeSerializer(read_only=True)
    color_id = serializers.IntegerField(write_only=True, required=False)
    size_id = serializers.IntegerField(write_only=True, required=False)
    
    class Meta:
        model = ProductVariant
        fields = [
            'id', 'product', 'color', 'size', 'color_id', 'size_id',
            'sku', 'price', 'stock_quantity', 'weight', 'dimensions',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ProductTagSerializer(serializers.ModelSerializer):
    """Serializer para ProductTag"""
    tag = TagSerializer(read_only=True)
    tag_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = ProductTag
        fields = ['id', 'product', 'tag', 'tag_id']
        read_only_fields = ['id']


class SustainabilityMetricSerializer(serializers.ModelSerializer):
    """Serializer para SustainabilityMetric"""
    class Meta:
        model = SustainabilityMetric
        fields = [
            'id', 'product', 'carbon_footprint', 'water_usage',
            'waste_reduction', 'recyclability_score', 'eco_certifications',
            'sustainability_description', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UpcyclingProjectSerializer(serializers.ModelSerializer):
    """Serializer para UpcyclingProject"""
    before_images = serializers.SerializerMethodField()
    after_images = serializers.SerializerMethodField()
    
    class Meta:
        model = UpcyclingProject
        fields = [
            'id', 'product', 'original_item_description', 'transformation_process',
            'materials_added', 'time_invested', 'before_images', 'after_images',
            'environmental_impact', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_before_images(self, obj):
        return obj.before_images.url if obj.before_images else None
    
    def get_after_images(self, obj):
        return obj.after_images.url if obj.after_images else None


class ProductReviewSerializer(serializers.ModelSerializer):
    """Serializer para ProductReview"""
    user_name = serializers.CharField(source='user.user.first_name', read_only=True)
    
    class Meta:
        model = ProductReview
        fields = [
            'id', 'product', 'user', 'user_name', 'rating', 'title', 'comment',
            'is_verified_purchase', 'is_approved', 'helpful_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'is_verified_purchase', 'is_approved', 
            'helpful_count', 'created_at', 'updated_at'
        ]


class ProductListSerializer(serializers.ModelSerializer):
    """Serializer simplificado para listagem de produtos"""
    designer_name = serializers.CharField(source='designer.business_name', read_only=True)
    primary_image = serializers.SerializerMethodField()
    avg_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    min_price = serializers.SerializerMethodField()
    
    class Meta:
        model = Product
        fields = [
            'id', 'name', 'description', 'designer', 'designer_name', 'category',
            'subcategory', 'primary_image', 'min_price', 'avg_rating',
            'review_count', 'is_sustainable', 'is_upcycled', 'created_at'
        ]
    
    def get_primary_image(self, obj):
        image = obj.images.filter(is_primary=True).first()
        return image.image.url if image else None
    
    def get_avg_rating(self, obj):
        return obj.reviews.filter(is_approved=True).aggregate(
            avg=Avg('rating')
        )['avg'] or 0
    
    def get_review_count(self, obj):
        return obj.reviews.filter(is_approved=True).count()
    
    def get_min_price(self, obj):
        min_price = obj.variants.filter(is_active=True).aggregate(
            min_price=Min('price')
        )['min_price']
        return min_price or Decimal('0.00')


class ProductDetailSerializer(serializers.ModelSerializer):
    """Serializer completo para detalhes do produto"""
    designer_name = serializers.CharField(source='designer.business_name', read_only=True)
    category = CategorySerializer(read_only=True)
    subcategory = SubcategorySerializer(read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    materials = ProductMaterialSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    tags = ProductTagSerializer(many=True, read_only=True)
    reviews = ProductReviewSerializer(many=True, read_only=True)
    sustainability_metrics = SustainabilityMetricSerializer(read_only=True)
    upcycling_project = UpcyclingProjectSerializer(read_only=True)
    avg_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    view_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Product
        fields = [
            'id', 'name', 'description', 'designer', 'designer_name', 'category', 'subcategory',
            'images', 'materials', 'variants', 'tags', 'reviews',
            'sustainability_metrics', 'upcycling_project', 'production_time',
            'care_instructions', 'is_custom_order', 'is_sustainable',
            'is_upcycled', 'is_active', 'avg_rating', 'review_count',
            'view_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'view_count', 'created_at', 'updated_at']
    
    def get_avg_rating(self, obj):
        return obj.reviews.filter(is_approved=True).aggregate(
            avg=Avg('rating')
        )['avg'] or 0
    
    def get_review_count(self, obj):
        return obj.reviews.filter(is_approved=True).count()
    
    def get_view_count(self, obj):
        return obj.views.count()


class ProductCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer para criar/atualizar produtos"""
    class Meta:
        model = Product
        fields = [
            'id', 'name', 'description', 'category', 'subcategory',
            'production_time', 'care_instructions', 'is_custom_order', 
            'is_sustainable', 'is_upcycled', 'is_active'
        ]
        read_only_fields = ['id']


class WishlistSerializer(serializers.ModelSerializer):
    """Serializer para Wishlist"""
    product = ProductListSerializer(read_only=True)
    
    class Meta:
        model = Wishlist
        fields = ['id', 'user', 'product', 'created_at']
        read_only_fields = ['id', 'created_at']


class ProductViewSerializer(serializers.ModelSerializer):
    """Serializer para ProductView"""
    class Meta:
        model = ProductView
        fields = ['id', 'product', 'user', 'session_key', 'viewed_at']
        read_only_fields = ['id', 'viewed_at'] 