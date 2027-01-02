import { useState, useEffect } from 'react';
import { transactionApi } from '../api/transactionApi';
import type { Transaction } from './types';

export function useTransactionStore() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    transactionApi
      .getAll()
      .then((data) => {
        if (active) {
          setItems(data);
          setError(null);
        }
      })
      .catch(() => {
        if (active) {
          setError('Не удалось загрузить операции. Проверь, запущен ли fintrack-api.');
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const addTransaction = async (entry: Omit<Transaction, 'id' | 'date'>) => {
    try {
      const created = await transactionApi.create(entry);
      setItems((prev) => [created, ...prev]);
      setError(null);
    } catch {
      setError('Ошибка при добавлении операции');
    }
  };

  const updateTransaction = async (
    id: string,
    patch: Partial<Omit<Transaction, 'id' | 'date'>>,
  ) => {
    try {
      const updated = await transactionApi.update(id, patch);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      );
      setError(null);
    } catch {
      setError('Ошибка при обновлении операции');
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      await transactionApi.remove(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      setError(null);
    } catch {
      setError('Ошибка при удалении операции');
    }
  };

  return {
    items,
    isLoading,
    error,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
