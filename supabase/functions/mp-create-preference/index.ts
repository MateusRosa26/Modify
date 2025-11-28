// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'npm:@supabase/supabase-js@2';

const MP_PREFERENCES_URL = 'https://api.mercadopago.com/checkout/preferences';

console.info('mp-create-preference started (with coupon support)');

Deno.serve(async (req) => {
  try {
    // 1. Validar método HTTP
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({
        error: 'Method not allowed'
      }), {
        status: 405,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    // 2. Obter token do usuário
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({
        error: 'Unauthorized'
      }), {
        status: 401,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    // 3. Criar cliente Supabase
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: {
            Authorization: authHeader
          }
        }
      }
    );

    // 4. Verificar usuário autenticado
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error('Auth error:', authError);
      return new Response(JSON.stringify({
        error: 'Unauthorized'
      }), {
        status: 401,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    // 5. Processar request
    const body = await req.json();
    const { order_id, items, redirect_uri } = body;

    // 6. Validar campos obrigatórios
    if (!order_id || !items || items.length === 0 || !redirect_uri) {
      return new Response(JSON.stringify({
        error: 'Missing required fields: order_id, items, redirect_uri'
      }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    // 7. Validar estrutura dos items
    const invalidItems = items.filter((item) =>
      !item.title ||
      typeof item.quantity !== 'number' ||
      typeof item.unit_price !== 'number' ||
      item.quantity <= 0 ||
      item.unit_price <= 0
    );

    if (invalidItems.length > 0) {
      return new Response(JSON.stringify({
        error: 'Invalid items. Each item must have: title (string), quantity (number > 0), unit_price (number > 0)'
      }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    // 8. Buscar seller_id e dados do cupom dentro da tabela de orders
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: orderData, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('seller_id, coupon_code, coupon_discount_amount, platform_subsidy, seller_subsidy')
      .eq('id', order_id)
      .single();

    if (orderError || !orderData) {
      console.error('Order not found:', {
        order_id,
        error: orderError
      });
      return new Response(JSON.stringify({
        error: 'Order not found'
      }), {
        status: 404,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const seller_id = orderData.seller_id;

    // ⭐ NOVO: Extrair dados do cupom
    const couponDiscountAmount = Number(orderData.coupon_discount_amount || 0);
    const platformSubsidy = Number(orderData.platform_subsidy || 0);
    const sellerSubsidy = Number(orderData.seller_subsidy || 0);

    console.info('Order coupon data:', {
      order_id,
      coupon_code: orderData.coupon_code,
      coupon_discount_amount: couponDiscountAmount,
      platform_subsidy: platformSubsidy,
      seller_subsidy: sellerSubsidy
    });

    // 9. Buscar credenciais descriptografadas usando função SQL
    const encKey = Deno.env.get('TOKENS_ENCRYPTION_KEY');
    if (!encKey) {
      console.error('TOKENS_ENCRYPTION_KEY not configured');
      return new Response(JSON.stringify({
        error: 'Server misconfigured: encryption key not set'
      }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const { data: credentials, error: credError } = await supabaseAdmin.rpc(
      'get_decrypted_mp_credentials',
      {
        p_seller_id: seller_id,
        p_key: encKey
      }
    );

    if (credError || !credentials || credentials.length === 0) {
      console.error('Seller credential not found:', credError);
      return new Response(JSON.stringify({
        error: 'Seller not connected to Mercado Pago'
      }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const credential = credentials[0];

    // Verificar status do token
    if (credential.status === 'expired' || credential.status === 'revoked') {
      return new Response(JSON.stringify({
        error: 'Seller Mercado Pago token expired or revoked. Please reconnect.',
        status: credential.status
      }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    // Verificar data de expiração
    if (credential.token_expires_at) {
      const expiresAt = new Date(credential.token_expires_at);
      if (expiresAt < new Date()) {
        console.error('Token expired:', {
          expires_at: credential.token_expires_at
        });
        return new Response(JSON.stringify({
          error: 'Seller Mercado Pago token expired. Please reconnect.'
        }), {
          status: 400,
          headers: {
            'Content-Type': 'application/json'
          }
        });
      }
    }

    const decryptedToken = credential.mp_access_token;

    // 10. Buscar fee_percent do seller usando função SQL
    const { data: feePercentData, error: feeError } = await supabaseAdmin.rpc(
      'get_seller_fee_percent',
      { seller_id_param: seller_id }
    );

    if (feeError || feePercentData === null || feePercentData === undefined) {
      console.error('Failed to get seller fee percent:', {
        seller_id,
        error: feeError,
        feePercentData
      });
      return new Response(JSON.stringify({
        error: 'Failed to get seller fee configuration'
      }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const marketplaceFeePercentage = Number(feePercentData);

    // 11. Calcular total ORIGINAL (sem desconto)
    const totalAmount = items.reduce(
      (sum, item) => sum + item.unit_price * item.quantity,
      0
    );

    // ⭐ NOVO: Calcular marketplace_fee ajustado baseado no cupom
    const originalFee = Number((totalAmount * (marketplaceFeePercentage / 100)).toFixed(2));
    const adjustedFee = Math.max(0, originalFee - platformSubsidy);
    const finalAmount = totalAmount - couponDiscountAmount;

    console.info('Fee calculation:', {
      totalAmount,
      originalFee,
      platformSubsidy,
      adjustedFee,
      couponDiscountAmount,
      finalAmount
    });

    // 12. Formatar items para o padrão do MP
    const mpItems = items.map((item) => ({
      id: item.id || `item-${Math.random().toString(36).substr(2, 9)}`,
      title: item.title,
      description: item.description || item.title,
      picture_url: item.picture_url || undefined,
      category_id: item.category_id || 'others',
      quantity: item.quantity,
      unit_price: item.unit_price,
      currency_id: 'BRL'
    }));

    // 13. Obter URL base do projeto (para deep links e webhooks)
    const projectUrl = Deno.env.get('PROJECT_URL') || 'modify://';
    const supabaseUrl = Deno.env.get('SUPABASE_URL');

    // 14. Criar preferência no Mercado Pago
    // ⭐ NOVO: Adicionar transaction_amount se houver cupom
    const mpPayload: any = {
      items: mpItems,
      external_reference: order_id,
      marketplace: Deno.env.get('MP_APP_ID'),
      marketplace_fee: adjustedFee,
      back_urls: {
        success: `${redirect_uri}${order_id}/status`,
        pending: `${redirect_uri}${order_id}/status`,
        failure: `${redirect_uri}${order_id}/status`
      },
      notification_url: `${supabaseUrl}/functions/v1/mp-webhook-2-0`,
      auto_return: 'all',
      statement_descriptor: 'MODIFYMKT',
      expires: true,
      expiration_date_from: new Date().toISOString(),
      expiration_date_to: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    };

    // ⭐ NOVO: Se houver cupom, adicionar transaction_amount
    if (couponDiscountAmount > 0) {
      mpPayload.transaction_amount = finalAmount;
      console.info('Coupon applied - transaction_amount set to:', finalAmount);
    }

    const mpResponse = await fetch(MP_PREFERENCES_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${decryptedToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(mpPayload)
    });

    if (!mpResponse.ok) {
      const errorData = await mpResponse.json();
      console.error('Mercado Pago API error:', {
        status: mpResponse.status,
        error: errorData
      });
      return new Response(JSON.stringify({
        error: 'Failed to create payment preference',
        details: errorData,
        mp_status: mpResponse.status
      }), {
        status: mpResponse.status,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const mpData = await mpResponse.json();

    // 15. Salvar preference_id e marketplace_fee na order
    const { error: updateError } = await supabaseAdmin
      .from('orders')
      .update({
        mp_preference_id: mpData.id,
        mp_marketplace_fee: adjustedFee,
        mp_init_point: mpData.init_point,
        mp_external_reference: order_id,
        status: 'PENDING_PAYMENT',
        updated_at: new Date().toISOString()
      })
      .eq('id', order_id);

    if (updateError) {
      console.error('Failed to update order:', updateError);
      // Não retornar erro aqui, preferência já foi criada no MP
      // Registrar para monitoramento
    }

    const responseData = {
      success: true,
      preference_id: mpData.id,
      init_point: mpData.init_point,
      sandbox_init_point: mpData.sandbox_init_point,
      total_amount: totalAmount,
      marketplace_fee: adjustedFee,
      order_id: order_id,
      // ⭐ NOVO: Incluir dados do cupom na resposta
      coupon_applied: couponDiscountAmount > 0,
      coupon_discount: couponDiscountAmount,
      final_amount: finalAmount
    };

    // 16. Retornar init_point para o app
    return new Response(JSON.stringify(responseData), {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });

  } catch (error) {
    console.error('Error in mp-create-preference:', error);
    return new Response(JSON.stringify({
      error: error.message || 'Internal server error',
      stack: error.stack
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }
});

