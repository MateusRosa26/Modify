from rest_framework import serializers
from decimal import Decimal
from django.db.models import Sum
from .models import (
    Order, OrderItem, OrderStatus, Payment, PaymentMethod,
    Shipping, ShippingMethod, OrderTracking, Refund,
    Review, OrderCustomization, OrderMessage
)
from products.serializers import ProductDetailSerializer, ProductVariantSerializer
from accounts.serializers import UserProfileSerializer, DesignerSerializer, AddressSerializer


class PaymentMethodSerializer(serializers.ModelSerializer):
    """Serializer para PaymentMethod"""
    class Meta:
        model = PaymentMethod
        fields = [
            'id', 'name', 'description', 'is_active', 'processing_fee',
            'min_amount', 'max_amount', 'supported_currencies'
        ]
        read_only_fields = ['id']


class ShippingMethodSerializer(serializers.ModelSerializer):
    """Serializer para ShippingMethod"""
    class Meta:
        model = ShippingMethod
        fields = [
            'id', 'name', 'description', 'base_price', 'price_per_kg',
            'estimated_days_min', 'estimated_days_max', 'is_active',
            'max_weight', 'max_dimensions'
        ]
        read_only_fields = ['id']


class OrderStatusSerializer(serializers.ModelSerializer):
    """Serializer para OrderStatus"""
    class Meta:
        model = OrderStatus
        fields = [
            'id', 'order', 'status', 'notes', 'changed_by',
            'estimated_completion', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class OrderItemSerializer(serializers.ModelSerializer):
    """Serializer para OrderItem"""
    product = ProductDetailSerializer(read_only=True)
    variant = ProductVariantSerializer(read_only=True)
    total_price = serializers.SerializerMethodField()
    
    class Meta:
        model = OrderItem
        fields = [
            'id', 'order', 'product', 'variant', 'quantity',
            'unit_price', 'total_price', 'customization_details',
            'special_instructions', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_total_price(self, obj):
        return obj.quantity * obj.unit_price


class OrderCustomizationSerializer(serializers.ModelSerializer):
    """Serializer para OrderCustomization"""
    class Meta:
        model = OrderCustomization
        fields = [
            'id', 'order_item', 'customization_type', 'description',
            'additional_cost', 'estimated_time', 'is_approved',
            'approval_notes', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class PaymentSerializer(serializers.ModelSerializer):
    """Serializer para Payment"""
    payment_method = PaymentMethodSerializer(read_only=True)
    
    class Meta:
        model = Payment
        fields = [
            'id', 'order', 'payment_method', 'amount', 'currency',
            'status', 'transaction_id', 'gateway_response',
            'processed_at', 'created_at'
        ]
        read_only_fields = [
            'id', 'transaction_id', 'gateway_response',
            'processed_at', 'created_at'
        ]


class ShippingSerializer(serializers.ModelSerializer):
    """Serializer para Shipping"""
    shipping_method = ShippingMethodSerializer(read_only=True)
    shipping_address = AddressSerializer(read_only=True)
    
    class Meta:
        model = Shipping
        fields = [
            'id', 'order', 'shipping_method', 'shipping_address',
            'cost', 'tracking_number', 'carrier', 'estimated_delivery',
            'actual_delivery', 'status', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class OrderTrackingSerializer(serializers.ModelSerializer):
    """Serializer para OrderTracking"""
    class Meta:
        model = OrderTracking
        fields = [
            'id', 'order', 'status', 'location', 'description',
            'timestamp', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class OrderMessageSerializer(serializers.ModelSerializer):
    """Serializer para OrderMessage"""
    sender_name = serializers.CharField(source='sender.user.first_name', read_only=True)
    
    class Meta:
        model = OrderMessage
        fields = [
            'id', 'order', 'sender', 'sender_name', 'message',
            'is_from_designer', 'attachment', 'is_read',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class ReviewSerializer(serializers.ModelSerializer):
    """Serializer para Review"""
    reviewer = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = Review
        fields = [
            'id', 'order', 'reviewer', 'reviewed_user', 'rating',
            'comment', 'review_type', 'is_public', 'is_approved',
            'helpful_count', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'is_approved', 'helpful_count', 
            'created_at', 'updated_at'
        ]


class RefundSerializer(serializers.ModelSerializer):
    """Serializer para Refund"""
    class Meta:
        model = Refund
        fields = [
            'id', 'order', 'reason', 'amount', 'status',
            'requested_by', 'processed_by', 'notes',
            'requested_at', 'processed_at'
        ]
        read_only_fields = [
            'id', 'processed_by', 'requested_at', 'processed_at'
        ]


class OrderListSerializer(serializers.ModelSerializer):
    """Serializer simplificado para listagem de pedidos"""
    client = UserProfileSerializer(read_only=True)
    designer = DesignerSerializer(read_only=True)
    current_status = serializers.SerializerMethodField()
    total_amount = serializers.SerializerMethodField()
    item_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'client', 'designer', 'status',
            'current_status', 'total_amount', 'item_count',
            'created_at', 'updated_at'
        ]
    
    def get_current_status(self, obj):
        latest_status = obj.status_history.order_by('-created_at').first()
        return OrderStatusSerializer(latest_status).data if latest_status else None
    
    def get_total_amount(self, obj):
        return obj.subtotal + obj.shipping_cost + obj.tax_amount
    
    def get_item_count(self, obj):
        return obj.items.aggregate(total=Sum('quantity'))['total'] or 0


class OrderDetailSerializer(serializers.ModelSerializer):
    """Serializer completo para detalhes do pedido"""
    client = UserProfileSerializer(read_only=True)
    designer = DesignerSerializer(read_only=True)
    billing_address = AddressSerializer(read_only=True)
    shipping_address = AddressSerializer(read_only=True)
    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusSerializer(many=True, read_only=True)
    payments = PaymentSerializer(many=True, read_only=True)
    shipping_info = ShippingSerializer(read_only=True)
    tracking_updates = OrderTrackingSerializer(many=True, read_only=True)
    messages = OrderMessageSerializer(many=True, read_only=True)
    reviews = ReviewSerializer(many=True, read_only=True)
    refunds = RefundSerializer(many=True, read_only=True)
    total_amount = serializers.SerializerMethodField()
    current_status = serializers.SerializerMethodField()
    
    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'client', 'designer', 'status',
            'billing_address', 'shipping_address', 'items',
            'subtotal', 'shipping_cost', 'tax_amount', 'total_amount',
            'currency', 'special_instructions', 'is_gift',
            'gift_message', 'estimated_completion', 'status_history',
            'payments', 'shipping_info', 'tracking_updates',
            'messages', 'reviews', 'refunds', 'current_status',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'order_number', 'created_at', 'updated_at']
    
    def get_total_amount(self, obj):
        return obj.subtotal + obj.shipping_cost + obj.tax_amount
    
    def get_current_status(self, obj):
        latest_status = obj.status_history.order_by('-created_at').first()
        return OrderStatusSerializer(latest_status).data if latest_status else None


class OrderCreateSerializer(serializers.ModelSerializer):
    """Serializer para criar pedidos"""
    items = OrderItemSerializer(many=True)
    
    class Meta:
        model = Order
        fields = [
            'client', 'designer', 'billing_address', 'shipping_address',
            'items', 'special_instructions', 'is_gift', 'gift_message'
        ]
    
    def create(self, validated_data):
        items_data = validated_data.pop('items')
        order = Order.objects.create(**validated_data)
        
        # Calcular totais baseados nos itens
        subtotal = Decimal('0.00')
        for item_data in items_data:
            item = OrderItem.objects.create(order=order, **item_data)
            subtotal += item.quantity * item.unit_price
        
        order.subtotal = subtotal
        order.save()
        
        return order


class OrderUpdateSerializer(serializers.ModelSerializer):
    """Serializer para atualizar pedidos"""
    class Meta:
        model = Order
        fields = [
            'status', 'shipping_cost', 'tax_amount', 'special_instructions',
            'estimated_completion'
        ] 