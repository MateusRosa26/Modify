import { useQuery } from '@tanstack/react-query';
import { Address } from '../types/user';
import { addresses } from '../data/addresses';

export const useAddresses = () =>
  useQuery<Address[]>({
    queryKey: ['addresses'],
    queryFn: async () => addresses,
  });

export const useAddress = (addressId: string) =>
  useQuery<Address | undefined>({
    queryKey: ['addresses', addressId],
    queryFn: async () => addresses.find(address => address.id === addressId),
    enabled: !!addressId,
  }); 