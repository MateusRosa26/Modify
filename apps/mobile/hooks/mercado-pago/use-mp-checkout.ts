import { supabase } from "../../lib/supabase"

export const useMPCheckout = () => {
    const createPreference = async (items: any[]) => {
        const mockOrderId = 'test-order-1761171457'
        const mockItems = [
            {
                id: "prod-001",
                title: "Produto Teste 1",
                description: "Descrição do produto teste 1",
                quantity: 2,
                unit_price: 25.50
              },
              {
                id: "prod-002",
                title: "Produto Teste 2",
                description: "Descrição do produto teste 2",
                quantity: 1,
                unit_price: 45.00
              }
        ]
        const { data, error } = await supabase.functions.invoke('mp-create-preference', {
            body: {
                order_id: mockOrderId,
                items: mockItems
            }
        })
        console.log('useMPCheckout createPreference data:', data)
        console.log('useMPCheckout createPreference error:', error)
    }
    return {
        createPreference
    }
}