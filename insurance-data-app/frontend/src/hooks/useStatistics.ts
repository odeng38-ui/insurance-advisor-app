import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface DeathCause {
  rank: number;
  cause: string;
  rate: number;
}

export interface Disease {
  rank: number;
  name: string;
  count: number;
}

export const useDeathCauses = () => {
  return useQuery<DeathCause[]>({
    queryKey: ['deathCauses'],
    queryFn: async () => {
      const { data } = await axios.get(`${API_BASE_URL}/api/death-cause`);
      return data;
    },
  });
};

export const useDiseases = () => {
  return useQuery<Disease[]>({
    queryKey: ['diseases'],
    queryFn: async () => {
      const { data } = await axios.get(`${API_BASE_URL}/api/disease`);
      return data;
    },
  });
};
