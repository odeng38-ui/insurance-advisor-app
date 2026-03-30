import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface LifeTableData {
  life_expectancy: number;
  death_prob_10y: number;
  age: number;
  gender: 'M' | 'F';
  is_mock?: boolean;
}

export const useLifeTable = (age: number, gender: 'M' | 'F') => {
  return useQuery<LifeTableData>({
    queryKey: ['lifeTable', age, gender],
    queryFn: async () => {
      const { data } = await axios.get(`${API_BASE_URL}/api/life-table`, {
        params: { age, gender },
      });
      return data;
    },
    enabled: !!age && !!gender,
  });
};
