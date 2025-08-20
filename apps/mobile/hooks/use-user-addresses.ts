import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export type UIAddress = {
  id: string;
  address_type: string;
  label?: string | null;
  street_address: string;
  address_line_2?: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  latitude?: number | null;
  longitude?: number | null;
};

export function useUserAddresses() {
  const queryClient = useQueryClient();

  const list = useQuery<UIAddress[]>({
    queryKey: ["user", "addresses"],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from("addresses")
        .select(
          `id,address_type,label,street_address,address_line_2,city,state,postal_code,country,is_default,latitude,longitude`
        )
        .eq("user_id", user.id)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []) as UIAddress[];
    },
  });

  const add = useMutation({
    mutationFn: async (payload: Omit<UIAddress, "id">) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const { data, error } = await supabase
        .from("addresses")
        .insert([
          {
            user_id: user.id,
            ...payload,
          },
        ])
        .select()
        .single();
      if (error) throw error;
      return data as UIAddress;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "addresses"] });
    },
  });

  const update = useMutation({
    mutationFn: async ({
      id,
      data: updates,
    }: {
      id: string;
      data: Partial<UIAddress>;
    }) => {
      const { data, error } = await supabase
        .from("addresses")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data as UIAddress;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "addresses"] });
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("addresses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "addresses"] });
    },
  });

  return {
    ...list,
    add: add.mutate,
    update: update.mutate,
    remove: remove.mutate,
  };
}
