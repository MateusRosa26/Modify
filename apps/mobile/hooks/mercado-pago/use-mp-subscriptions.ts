import { supabase } from "@/lib/supabase"
import * as Linking from 'expo-linking';

const useMPSubscriptions = () => {
  const subscribe = async (planId: string, frequency: 'monthly' | 'yearly') => {
    const redirectUri = Linking.createURL('/seller-dashboard/subscription-management')
    const { data, error } = await supabase.functions.invoke('mp-seller-subscribe', {
      body: {
        plan_id: planId,
        frequency: frequency,
        back_url: redirectUri
      }
    })

    if (error) {
        console.error('❌ Erro ao criar preferência:', error)
        return {success: false, data: error}
    }

    return {success: true, data}
  }

  return {
    subscribe
  }
}

export default useMPSubscriptions

