from rest_framework import serializers
from django.db.models import Q
from .models import (
    Conversation, Message, MessageAttachment, Notification,
    NotificationType, SupportTicket, SupportMessage, FAQ,
    Announcement, UserBlock
)
from accounts.serializers import UserProfileSerializer


class NotificationTypeSerializer(serializers.ModelSerializer):
    """Serializer para NotificationType"""
    class Meta:
        model = NotificationType
        fields = [
            'id', 'name', 'description', 'icon', 'color',
            'is_active', 'default_enabled'
        ]
        read_only_fields = ['id']


class MessageAttachmentSerializer(serializers.ModelSerializer):
    """Serializer para MessageAttachment"""
    file_size_formatted = serializers.SerializerMethodField()
    
    class Meta:
        model = MessageAttachment
        fields = [
            'id', 'message', 'file', 'file_name', 'file_size',
            'file_size_formatted', 'file_type', 'uploaded_at'
        ]
        read_only_fields = ['id', 'file_size', 'uploaded_at']
    
    def get_file_size_formatted(self, obj):
        """Formatar tamanho do arquivo em KB/MB"""
        size = obj.file_size
        if size < 1024:
            return f"{size} B"
        elif size < 1024 * 1024:
            return f"{size / 1024:.1f} KB"
        else:
            return f"{size / (1024 * 1024):.1f} MB"


class MessageSerializer(serializers.ModelSerializer):
    """Serializer para Message"""
    sender = UserProfileSerializer(read_only=True)
    attachments = MessageAttachmentSerializer(many=True, read_only=True)
    is_own_message = serializers.SerializerMethodField()
    
    class Meta:
        model = Message
        fields = [
            'id', 'conversation', 'sender', 'content', 'message_type',
            'attachments', 'is_read', 'read_at', 'is_edited',
            'edited_at', 'replied_to', 'is_own_message',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'is_read', 'read_at', 'is_edited',
            'edited_at', 'created_at', 'updated_at'
        ]
    
    def get_is_own_message(self, obj):
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            return obj.sender.user == request.user
        return False


class ConversationListSerializer(serializers.ModelSerializer):
    """Serializer simplificado para listagem de conversas"""
    participants = UserProfileSerializer(many=True, read_only=True)
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    other_participant = serializers.SerializerMethodField()
    
    class Meta:
        model = Conversation
        fields = [
            'id', 'conversation_type', 'participants', 'other_participant',
            'last_message', 'unread_count', 'is_active',
            'created_at', 'updated_at'
        ]
    
    def get_last_message(self, obj):
        last_message = obj.messages.order_by('-created_at').first()
        if last_message:
            return {
                'id': last_message.id,
                'content': last_message.content,
                'sender': last_message.sender.user.first_name,
                'created_at': last_message.created_at,
                'is_read': last_message.is_read
            }
        return None
    
    def get_unread_count(self, obj):
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            return obj.messages.filter(
                ~Q(sender__user=request.user),
                is_read=False
            ).count()
        return 0
    
    def get_other_participant(self, obj):
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            other_participants = obj.participants.exclude(user=request.user)
            if other_participants.exists():
                return UserProfileSerializer(other_participants.first()).data
        return None


class ConversationDetailSerializer(serializers.ModelSerializer):
    """Serializer completo para detalhes da conversa"""
    participants = UserProfileSerializer(many=True, read_only=True)
    messages = MessageSerializer(many=True, read_only=True)
    recent_messages = serializers.SerializerMethodField()
    
    class Meta:
        model = Conversation
        fields = [
            'id', 'conversation_type', 'title', 'participants',
            'messages', 'recent_messages', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_recent_messages(self, obj):
        """Retorna apenas as últimas 50 mensagens"""
        recent_messages = obj.messages.order_by('-created_at')[:50]
        return MessageSerializer(
            recent_messages,
            many=True,
            context=self.context
        ).data


class NotificationSerializer(serializers.ModelSerializer):
    """Serializer para Notification"""
    notification_type = NotificationTypeSerializer(read_only=True)
    sender = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = Notification
        fields = [
            'id', 'recipient', 'notification_type', 'sender',
            'title', 'message', 'data', 'is_read', 'read_at',
            'created_at'
        ]
        read_only_fields = ['id', 'read_at', 'created_at']


class SupportMessageSerializer(serializers.ModelSerializer):
    """Serializer para SupportMessage"""
    sender_name = serializers.CharField(source='sender.user.first_name', read_only=True)
    
    class Meta:
        model = SupportMessage
        fields = [
            'id', 'ticket', 'sender', 'sender_name', 'message',
            'is_from_staff', 'attachment', 'created_at'
        ]
        read_only_fields = ['id', 'is_from_staff', 'created_at']


class SupportTicketSerializer(serializers.ModelSerializer):
    """Serializer para SupportTicket"""
    user = UserProfileSerializer(read_only=True)
    messages = SupportMessageSerializer(many=True, read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.first_name', read_only=True)
    
    class Meta:
        model = SupportTicket
        fields = [
            'id', 'user', 'subject', 'description', 'category',
            'priority', 'status', 'assigned_to', 'assigned_to_name',
            'messages', 'resolution', 'created_at', 'updated_at',
            'resolved_at'
        ]
        read_only_fields = [
            'id', 'assigned_to', 'resolution',
            'created_at', 'updated_at', 'resolved_at'
        ]


class FAQSerializer(serializers.ModelSerializer):
    """Serializer para FAQ"""
    class Meta:
        model = FAQ
        fields = [
            'id', 'category', 'question', 'answer', 'sort_order',
            'is_active', 'view_count', 'helpful_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'view_count', 'helpful_count',
            'created_at', 'updated_at'
        ]


class AnnouncementSerializer(serializers.ModelSerializer):
    """Serializer para Announcement"""
    class Meta:
        model = Announcement
        fields = [
            'id', 'title', 'content', 'announcement_type',
            'target_audience', 'is_active', 'is_pinned',
            'published_at', 'expires_at', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserBlockSerializer(serializers.ModelSerializer):
    """Serializer para UserBlock"""
    blocker = UserProfileSerializer(read_only=True)
    blocked = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = UserBlock
        fields = [
            'id', 'blocker', 'blocked', 'reason', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class ConversationCreateSerializer(serializers.ModelSerializer):
    """Serializer para criar conversas"""
    participants = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True
    )
    
    class Meta:
        model = Conversation
        fields = ['conversation_type', 'title', 'participants']
    
    def create(self, validated_data):
        participants_ids = validated_data.pop('participants')
        conversation = Conversation.objects.create(**validated_data)
        
        # Adicionar participantes
        from accounts.models import UserProfile
        participants = UserProfile.objects.filter(id__in=participants_ids)
        conversation.participants.set(participants)
        
        return conversation


class MessageCreateSerializer(serializers.ModelSerializer):
    """Serializer para criar mensagens"""
    class Meta:
        model = Message
        fields = [
            'conversation', 'content', 'message_type', 'replied_to'
        ] 