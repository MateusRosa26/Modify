from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import transaction
from .models import (
    UserProfile, Designer, Client, DesignerPortfolio,
    DesignerSpecialty, Address, UserPreferences,
    UserNotificationSettings, DesignerVerification
)


class UserSerializer(serializers.ModelSerializer):
    """Serializer básico para User"""
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'date_joined']
        read_only_fields = ['id', 'date_joined']


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer para UserProfile"""
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = UserProfile
        fields = [
            'id', 'user', 'user_type', 'phone', 'avatar', 'bio',
            'birth_date', 'is_verified', 'verification_date',
            'is_active', 'last_activity', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'is_verified', 'verification_date', 
            'last_activity', 'created_at', 'updated_at'
        ]


class AddressSerializer(serializers.ModelSerializer):
    """Serializer para Address"""
    class Meta:
        model = Address
        fields = [
            'id', 'user', 'type', 'street', 'number', 'complement',
            'neighborhood', 'city', 'state', 'zipcode', 'country',
            'is_default', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class DesignerSpecialtySerializer(serializers.ModelSerializer):
    """Serializer para DesignerSpecialty"""
    class Meta:
        model = DesignerSpecialty
        fields = ['id', 'name', 'description', 'is_active']
        read_only_fields = ['id']


class DesignerPortfolioSerializer(serializers.ModelSerializer):
    """Serializer para DesignerPortfolio"""
    class Meta:
        model = DesignerPortfolio
        fields = [
            'id', 'designer', 'title', 'description', 'image',
            'project_type', 'completion_date', 'client_testimonial',
            'is_featured', 'view_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'view_count', 'created_at', 'updated_at']


class DesignerSerializer(serializers.ModelSerializer):
    """Serializer para Designer"""
    user_profile = UserProfileSerializer(read_only=True)
    specialties = DesignerSpecialtySerializer(many=True, read_only=True)
    portfolio_items = DesignerPortfolioSerializer(many=True, read_only=True)
    
    class Meta:
        model = Designer
        fields = [
            'id', 'user_profile', 'business_name', 'business_description',
            'specialties', 'experience_years', 'min_order_value',
            'avg_delivery_time', 'rating', 'total_reviews',
            'total_orders', 'is_available', 'verification_status',
            'portfolio_items', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'rating', 'total_reviews', 'total_orders',
            'verification_status', 'created_at', 'updated_at'
        ]


class ClientSerializer(serializers.ModelSerializer):
    """Serializer para Client"""
    user_profile = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = Client
        fields = [
            'id', 'user_profile', 'style_preferences', 'budget_range',
            'favorite_designers', 'total_orders', 'total_spent',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'total_orders', 'total_spent', 
            'created_at', 'updated_at'
        ]


class UserPreferencesSerializer(serializers.ModelSerializer):
    """Serializer para UserPreferences"""
    class Meta:
        model = UserPreferences
        fields = [
            'id', 'user', 'language', 'currency', 'timezone',
            'theme', 'email_notifications', 'push_notifications',
            'sms_notifications', 'marketing_emails', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserNotificationSettingsSerializer(serializers.ModelSerializer):
    """Serializer para UserNotificationSettings"""
    class Meta:
        model = UserNotificationSettings
        fields = [
            'id', 'user', 'order_updates', 'chat_messages', 'promotions',
            'newsletter', 'designer_updates', 'system_notifications',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class DesignerVerificationSerializer(serializers.ModelSerializer):
    """Serializer para DesignerVerification"""
    class Meta:
        model = DesignerVerification
        fields = [
            'id', 'designer', 'document_type', 'document_number',
            'document_image', 'business_registration', 'status',
            'submitted_at', 'reviewed_at', 'reviewer_notes'
        ]
        read_only_fields = [
            'id', 'status', 'submitted_at', 'reviewed_at', 'reviewer_notes'
        ]


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer para registro de usuário"""
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    user_type = serializers.ChoiceField(choices=UserProfile.USER_TYPE_CHOICES)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password_confirm', 'first_name', 'last_name', 'user_type']
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs
    
    def create(self, validated_data):
        user_type = validated_data.pop('user_type')
        validated_data.pop('password_confirm')
        
        with transaction.atomic():
            user = User.objects.create_user(**validated_data)
            profile = UserProfile.objects.create(user=user, user_type=user_type)
            
            # Criar registro específico baseado no tipo
            if user_type == UserProfile.DESIGNER:
                Designer.objects.create(user_profile=profile)
            elif user_type == UserProfile.CLIENT:
                Client.objects.create(user_profile=profile)
                
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer para login"""
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
    
    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')
        
        if username and password:
            user = authenticate(username=username, password=password)
            if not user:
                raise serializers.ValidationError('Invalid credentials')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled')
            attrs['user'] = user
        else:
            raise serializers.ValidationError('Must include username and password')
        
        return attrs 