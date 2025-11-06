import { supabase } from "@/lib/supabase"
import * as Linking from 'expo-linking';


interface MPCheckoutItem {
    id?: string
    title: string
    description?: string
    picture_url?: string
    category_id?: string
    quantity: number
    unit_price: number
}

export const useMPCheckout = () => {
    const createPreference = async (orderId: string, items: MPCheckoutItem[]) => {

        const redirectUri = Linking.createURL('/user/orders/')

        const { data, error } = await supabase.functions.invoke('mp-create-preference', {
            body: {
                order_id: orderId,
                items,
                redirect_uri: redirectUri
            }
        })
        console.log('useMPCheckout createPreference data:', data)
        console.log('useMPCheckout createPreference error:', error)
        
        if (error) {
            console.error('❌ Erro ao criar preferência:', error)
            return {success: false, data: error}
        }
        
        return {success: true, data}
    }
    return {
        createPreference
    }
}