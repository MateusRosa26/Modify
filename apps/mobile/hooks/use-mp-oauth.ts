import { useAuthSupabase } from "./use-auth-supabase";
import { supabase } from '../lib/supabase';
import { Alert } from 'react-native';

export const useMPOAuth = () => {
    const { user } = useAuthSupabase();

    const getMPOAuthURL = async () => {
        if (!user) {
            Alert.alert('Erro', 'Usuário não autenticado');
            return;
        }
        const { data, error } = await supabase.functions.invoke('mp-oauth-start')
        console.log('error:', error)


        if (error) {
            Alert.alert('Erro', error.message);
            return null;
        }

        const { auth_url: authURL } = data;
        return authURL;
    };

    return {
        getMPOAuthURL,
    };
};