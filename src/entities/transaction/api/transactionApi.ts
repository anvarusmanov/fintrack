import axios from 'axios';
import type { Transaction } from '../model/types';

const api = axios.create({
  baseURL: 'http://localhost:4000/api',
});

export const transactionApi = {
  async getAll(): Promise<Transaction[]> {
    const { data } = await api.get<Transaction[]>('/transactions');
    return data;
  },

  async create(entry: Omit<Transaction, 'id' | 'date'>): Promise<Transaction> {
    const { data } = await api.post<Transaction>('/transactions', entry);
    return data;
  },

  async update(
    id: string,
    patch: Partial<Omit<Transaction, 'id' | 'date'>>,
  ): Promise<Transaction> {
    const { data } = await api.patch<Transaction>(`/transactions/${id}`, patch);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/transactions/${id}`);
  },
};
