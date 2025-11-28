// =====================================================
// COMPONENT: CouponInput
// Input para aplicar cupons de desconto no checkout
// Data: 28/11/2025
// =====================================================

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCouponValidation } from '../hooks/use-coupon-validation';

interface CouponInputProps {
  userId: string;
  cartTotal: number;
  sellerId: string;
  onCouponApplied: (couponData: any) => void;
  onCouponRemoved: () => void;
  disabled?: boolean;
}

export function CouponInput({
  userId,
  cartTotal,
  sellerId,
  onCouponApplied,
  onCouponRemoved,
  disabled = false
}: CouponInputProps) {
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const { validateCoupon, isValidating } = useCouponValidation();

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      return;
    }

    const result = await validateCoupon({
      code: couponCode,
      userId,
      cartTotal,
      sellerId
    });

    if (result.isValid && result.coupon && result.calculation) {
      // Cupom válido - aplicar
      setAppliedCoupon(result);
      onCouponApplied(result);
    } else {
      // Cupom inválido - mostrar erro
      setAppliedCoupon(null);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setAppliedCoupon(null);
    onCouponRemoved();
  };

  // Se já tem cupom aplicado, mostrar resumo
  if (appliedCoupon) {
    return (
      <View style={{
        backgroundColor: '#F0FDF4',
        borderWidth: 1,
        borderColor: '#BBF7D0',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16
      }}>
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center flex-1">
            <View style={{
              backgroundColor: '#22C55E',
              borderRadius: 20,
              padding: 8,
              marginRight: 12
            }}>
              <Ionicons name="checkmark" size={16} color="white" />
            </View>
            <View className="flex-1">
              <Text style={{ fontWeight: 'bold', color: '#166534', fontSize: 16 }}>
                Cupom Aplicado!
              </Text>
              <Text style={{ color: '#15803D', fontSize: 14, marginTop: 4 }}>
                {appliedCoupon.coupon.code}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={handleRemoveCoupon}
            disabled={disabled}
            style={{ padding: 8 }}
          >
            <Ionicons name="close-circle" size={24} color="#16a34a" />
          </TouchableOpacity>
        </View>

        {appliedCoupon.coupon.description && (
          <Text style={{ color: '#15803D', fontSize: 14, marginBottom: 8 }}>
            {appliedCoupon.coupon.description}
          </Text>
        )}

        <View style={{
          backgroundColor: 'white',
          borderRadius: 12,
          padding: 12,
          marginTop: 8
        }}>
          <View className="flex-row justify-between items-center">
            <Text style={{ color: '#166534', fontWeight: '600', fontSize: 14 }}>
              Desconto aplicado:
            </Text>
            <Text style={{ color: '#16a34a', fontWeight: 'bold', fontSize: 18 }}>
              - R$ {appliedCoupon.calculation.discountAmount.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  // Input para digitar cupom
  return (
    <View style={{
      backgroundColor: 'white',
      borderWidth: 1,
      borderColor: '#E5E7EB',
      borderRadius: 16,
      padding: 16,
      marginBottom: 16
    }}>
      <View className="flex-row items-center mb-2">
        <Ionicons name="pricetag-outline" size={20} color="#E6A57E" />
        <Text style={{ 
          fontWeight: '600', 
          color: '#171717', 
          marginLeft: 8, 
          fontSize: 16 
        }}>
          Cupom de Desconto
        </Text>
      </View>

      <Text style={{ color: '#737373', fontSize: 14, marginBottom: 12 }}>
        Tem um cupom? Digite o código abaixo
      </Text>

      <View className="flex-row items-center">
        <View className="flex-1 mr-2">
          <TextInput
            value={couponCode}
            onChangeText={setCouponCode}
            placeholder="Digite o código"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!disabled && !isValidating}
            style={{
              backgroundColor: 'white',
              borderWidth: 1,
              borderColor: '#D1D5DB',
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 12,
              fontSize: 16,
              color: '#171717',
              fontWeight: '500'
            }}
          />
        </View>

        <TouchableOpacity
          onPress={handleApplyCoupon}
          disabled={disabled || isValidating || !couponCode.trim()}
          style={{
            borderRadius: 12,
            paddingHorizontal: 20,
            paddingVertical: 12,
            backgroundColor: disabled || isValidating || !couponCode.trim() 
              ? '#D1D5DB' 
              : '#E6A57E',
            minWidth: 80,
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {isValidating ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 14 }}>
              Aplicar
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Mensagem de erro se houver */}
      {!appliedCoupon && couponCode && !isValidating && (
        <View style={{
          marginTop: 12,
          backgroundColor: '#FEF2F2',
          borderWidth: 1,
          borderColor: '#FECACA',
          borderRadius: 12,
          padding: 12,
          flexDirection: 'row',
          alignItems: 'flex-start'
        }}>
          <Ionicons name="alert-circle" size={20} color="#DC2626" />
          <Text style={{ 
            color: '#991B1B', 
            fontSize: 14, 
            marginLeft: 8, 
            flex: 1 
          }}>
            Cupom inválido ou expirado. Verifique o código e tente novamente.
          </Text>
        </View>
      )}
    </View>
  );
}

