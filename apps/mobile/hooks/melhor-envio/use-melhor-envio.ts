import { supabase } from '@/lib/supabase'

const useMelhorEnvio = () => {
  const getShippingQuotes = async (cep: string, productIds: string[]) => {
    const { data, error } = await supabase.functions.invoke('me-shipping-quote', {
      body: {
        cep_destination: cep,
        product_ids: productIds
      }
    })
    console.log('data:', data)
    console.log('error:', error)

    if (error) {
      console.error('error:', error)
      return {
        success: false,
        data: error.message
      }
    }

    return {
      success: true,
      data: data
    }
  }
  
  return {
    getShippingQuotes,
  }
}

export default useMelhorEnvio