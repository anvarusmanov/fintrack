import { useState, useEffect } from 'react';
import type { Transaction } from './types';

const STORAGE_KEY = 'fintrack_transactions_v1';

const INITIAL_ITEMS: Transaction[] = [
  {
    id: '1',
    type: 'income',
    title: 'Первый заказ на вёрстку',
    category: 'Фриланс',
    amount: 3500,
    date: '25.12.2026',
  },
  {
    id: '2',
    type: 'expense',
    title: 'Книга и тетрадь',
    category: 'Учёба',
    amount: 650,
    date: '25.12.2026',
  },
];

export function useTransactionStore() {
  const [items, setItems] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_ITEMS;
    } catch {
      return INITIAL_ITEMS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addTransaction = (entry: Omit<Transaction, 'id' | 'date'>) => {
    const created: Transaction = {
      ...entry,
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('ru-RU'),
    };
    setItems((prev) => [created, ...prev]);
  };

  const updateTransaction = (
    id: string,
    patch: Partial<Omit<Transaction, 'id' | 'date'>>,
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const deleteTransaction = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return { items, addTransaction, updateTransaction, deleteTransaction };
}
