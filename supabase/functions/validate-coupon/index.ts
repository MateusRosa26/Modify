// =====================================================
// EDGE FUNCTION: validate-coupon
// Descrição: Valida cupons e calcula descontos
// Data: 28/11/2025
// =====================================================

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'npm:@supabase/supabase-js@2';

interface ValidateCouponRequest {
  code: string;
  userId: string;
  cartTotal: number;
  sellerId: string;
  userEmail?: string;
  userCpf?: string;
}

interface CouponData {
  id: string;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed_amount';
  discount_value: number;
  subsidy_type: 'platform' | 'seller' | 'shared';
  max_uses: number | null;
  current_uses: number;
  max_uses_per_user: number;
  applicable_to: string;
  min_purchase_amount: number;
  max_discount_amount: number | null;
  is_active: boolean;
  valid_from: string;
  valid_until: string | null;
  platform_share_percent?: number;
}

console.info('validate-coupon function started');

Deno.serve(async (req) => {
  try {
    // 1. Validar método HTTP
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ error: 'Method not allowed' }),
        { status: 405, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 2. Obter token do usuário
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 3. Criar cliente Supabase
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: authHeader }
        }
      }
    );

    // 4. Verificar usuário autenticado
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error('Auth error:', authError);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 5. Processar request
    const body: ValidateCouponRequest = await req.json();
    const { code, userId, cartTotal, sellerId, userEmail, userCpf } = body;

    // 6. Validar campos obrigatórios
    if (!code || !userId || !cartTotal || !sellerId) {
      return new Response(
        JSON.stringify({
          error: 'Missing required fields: code, userId, cartTotal, sellerId'
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 7. Validar cartTotal
    if (cartTotal <= 0) {
      return new Response(
        JSON.stringify({ error: 'Cart total must be greater than 0' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 8. Buscar cupom por código
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: coupon, error: couponError } = await supabaseAdmin
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .single();

    if (couponError || !coupon) {
      console.error('Coupon not found:', couponError);
      return new Response(
        JSON.stringify({
          isValid: false,
          error: 'Cupom não encontrado ou inativo'
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const couponData = coupon as CouponData;

    // 9. Verificar validade temporal
    const now = new Date();
    const validFrom = new Date(couponData.valid_from);
    const validUntil = couponData.valid_until ? new Date(couponData.valid_until) : null;

    if (now < validFrom) {
      return new Response(
        JSON.stringify({
          isValid: false,
          error: 'Este cupom ainda não está válido'
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (validUntil && now > validUntil) {
      return new Response(
        JSON.stringify({
          isValid: false,
          error: 'Este cupom expirou'
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 10. Verificar limite total de usos
    if (couponData.max_uses !== null && couponData.current_uses >= couponData.max_uses) {
      return new Response(
        JSON.stringify({
          isValid: false,
          error: 'Este cupom está esgotado'
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 11. Verificar limite de usos por usuário
    const { data: usageData, error: usageError } = await supabaseAdmin
      .from('coupon_usage')
      .select('id')
      .eq('coupon_id', couponData.id)
      .eq('user_id', userId)
      .eq('status', 'confirmed');

    if (usageError) {
      console.error('Error checking usage:', usageError);
    }

    const userUsageCount = usageData?.length || 0;

    if (couponData.max_uses_per_user && userUsageCount >= couponData.max_uses_per_user) {
      return new Response(
        JSON.stringify({
          isValid: false,
          error: 'Você já utilizou este cupom o número máximo de vezes'
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 12. Verificar valor mínimo de compra
    if (cartTotal < couponData.min_purchase_amount) {
      return new Response(
        JSON.stringify({
          isValid: false,
          error: `Valor mínimo de compra: R$ ${couponData.min_purchase_amount.toFixed(2)}`
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 13. Verificar aplicabilidade (primeiro pedido)
    if (couponData.applicable_to === 'first_order_only') {
      const { data: ordersData, error: ordersError } = await supabaseAdmin
        .from('orders')
        .select('id')
        .eq('user_id', userId)
        .not('status', 'in', '(CANCELLED,PENDING_PAYMENT)');

      if (ordersError) {
        console.error('Error checking orders:', ordersError);
      }

      const orderCount = ordersData?.length || 0;

      if (orderCount > 0) {
        return new Response(
          JSON.stringify({
            isValid: false,
            error: 'Este cupom é válido apenas para o primeiro pedido'
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    // 14. Verificar aplicabilidade (usuários específicos)
    if (couponData.applicable_to === 'specific_users') {
      const applicableUserIds = (couponData.applicable_user_ids as any) || [];
      const applicableEmails = (couponData.applicable_user_emails as any) || [];
      const applicableCpfs = (couponData.applicable_user_cpfs as any) || [];

      const isApplicable = 
        (Array.isArray(applicableUserIds) && applicableUserIds.includes(userId)) ||
        (userEmail && Array.isArray(applicableEmails) && applicableEmails.includes(userEmail)) ||
        (userCpf && Array.isArray(applicableCpfs) && applicableCpfs.includes(userCpf));

      if (!isApplicable) {
        return new Response(
          JSON.stringify({
            isValid: false,
            error: 'Este cupom não está disponível para você'
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    // 15. Buscar fee do vendedor
    const { data: feeData, error: feeError } = await supabaseAdmin.rpc(
      'get_seller_fee_percent',
      { seller_id_param: sellerId }
    );

    if (feeError || feeData === null) {
      console.error('Error getting seller fee:', feeError);
      return new Response(
        JSON.stringify({ error: 'Erro ao buscar configuração do vendedor' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const sellerFeePercent = Number(feeData);

    // 16. Calcular desconto
    let discountAmount = 0;

    if (couponData.discount_type === 'percentage') {
      discountAmount = cartTotal * (couponData.discount_value / 100);
    } else {
      discountAmount = couponData.discount_value;
    }

    // Aplicar desconto máximo se configurado
    if (couponData.max_discount_amount && discountAmount > couponData.max_discount_amount) {
      discountAmount = couponData.max_discount_amount;
    }

    // Garantir que desconto não seja maior que o total
    if (discountAmount > cartTotal) {
      discountAmount = cartTotal;
    }

    // 17. Calcular subsídios
    const originalFee = cartTotal * (sellerFeePercent / 100);
    let platformSubsidy = 0;
    let sellerSubsidy = 0;

    switch (couponData.subsidy_type) {
      case 'platform':
        // Empresa subsidia 100%
        platformSubsidy = discountAmount;
        sellerSubsidy = 0;
        break;

      case 'seller':
        // Vendedor subsidia 100%
        platformSubsidy = 0;
        sellerSubsidy = discountAmount;
        break;

      case 'shared':
        // Compartilhado
        const platformSharePercent = couponData.platform_share_percent || 50;
        const desiredPlatformSubsidy = discountAmount * (platformSharePercent / 100);
        
        // Limitar ao fee máximo (empresa não pode subsidiar mais que o fee)
        platformSubsidy = Math.min(desiredPlatformSubsidy, originalFee);
        
        // Vendedor cobre o resto
        sellerSubsidy = discountAmount - platformSubsidy;
        break;
    }

    // 18. Calcular valores finais
    const adjustedFee = Math.max(0, originalFee - platformSubsidy);
    const finalAmount = cartTotal - discountAmount;

    // 19. Retornar resultado
    return new Response(
      JSON.stringify({
        isValid: true,
        coupon: {
          id: couponData.id,
          code: couponData.code,
          description: couponData.description,
          discount_type: couponData.discount_type,
          discount_value: couponData.discount_value,
          subsidy_type: couponData.subsidy_type
        },
        calculation: {
          cartTotal: Number(cartTotal.toFixed(2)),
          discountAmount: Number(discountAmount.toFixed(2)),
          finalAmount: Number(finalAmount.toFixed(2)),
          originalFee: Number(originalFee.toFixed(2)),
          adjustedFee: Number(adjustedFee.toFixed(2)),
          platformSubsidy: Number(platformSubsidy.toFixed(2)),
          sellerSubsidy: Number(sellerSubsidy.toFixed(2))
        }
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in validate-coupon:', error);
    return new Response(
      JSON.stringify({
        error: error.message || 'Internal server error',
        stack: error.stack
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});

