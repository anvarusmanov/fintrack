import { useState, useMemo, useEffect } from 'react';
import {
  Plus,
  Trash2,
  TrendingUp,
  TrendingDown,
  Wallet,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import {
  useTransactionStore,
  type Transaction,
  type TransactionType,
} from '../../../entities/transaction';

const CATEGORIES = ['Фриланс', 'Учёба', 'Еда', 'Транспорт', 'Покупки', 'Другое'];
const GOAL_STORAGE_KEY = 'fintrack_goal_v1';

export function OverviewView() {
    const {
    items,
    isLoading,
    error,
    addTransaction,
    updateTransaction,
    deleteTransaction,
  } = useTransactionStore();


  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [filter, setFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [goalAmount, setGoalAmount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(GOAL_STORAGE_KEY);
      const parsed = saved ? Number(saved) : 50000;
      return parsed > 0 ? parsed : 50000;
    } catch {
      return 50000;
    }
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState(CATEGORIES[0]);
  const [editAmount, setEditAmount] = useState('');
  const [editType, setEditType] = useState<TransactionType>('expense');

  useEffect(() => {
    localStorage.setItem(GOAL_STORAGE_KEY, String(goalAmount));
  }, [goalAmount]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditingId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const summary = useMemo(() => {
    const income = items
      .filter((i) => i.type === 'income')
      .reduce((acc, i) => acc + i.amount, 0);
    const expense = items
      .filter((i) => i.type === 'expense')
      .reduce((acc, i) => acc + i.amount, 0);
    const balance = income - expense;
    const goalPercent =
      goalAmount > 0
        ? Math.min(100, Math.max(0, Math.round((balance / goalAmount) * 100)))
        : 0;
    return { income, expense, balance, goalPercent };
  }, [items, goalAmount]);

  const visibleItems = useMemo(() => {
    return items.filter((i) => {
      const matchesType = filter === 'all' || i.type === filter;
      const matchesCategory =
        categoryFilter === 'all' || i.category === categoryFilter;
      return matchesType && matchesCategory;
    });
  }, [items, filter, categoryFilter]);

  const categoryStats = useMemo(() => {
    const map = new Map<string, number>();
    items
      .filter((i) => i.type === 'expense')
      .forEach((i) => {
        map.set(i.category, (map.get(i.category) ?? 0) + i.amount);
      });

    return Array.from(map.entries())
      .map(([name, total]) => ({
        name,
        total,
        percent:
          summary.expense > 0 ? Math.round((total / summary.expense) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [items, summary.expense]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!title.trim() || !numeric || numeric <= 0) return;

    addTransaction({
      type,
      title: title.trim(),
      category,
      amount: numeric,
    });
    setTitle('');
    setAmount('');
  };

  const startEdit = (item: Transaction) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditAmount(String(item.amount));
    setEditType(item.type);
  };

  const saveEdit = (id: string) => {
    const numeric = Number(editAmount);
    if (!editTitle.trim() || !numeric || numeric <= 0) return;
    updateTransaction(id, {
      title: editTitle.trim(),
      category: editCategory,
      amount: numeric,
      type: editType,
    });
    setEditingId(null);
  };

  return (
    <main className="ft-container">
      <header className="ft-header">
        <div>
          <h1 className="ft-title">FinTrack</h1>
          <p className="ft-subtitle">Личный учёт доходов, расходов и накоплений</p>
        </div>
      </header>

      {error && (
        <div
          className="ft-panel"
          style={{
            borderColor: '#fecaca',
            background: '#fef2f2',
            color: '#b91c1c',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {error}
        </div>
      )}

      {isLoading && (
        <div className="ft-panel" style={{ fontSize: 13, color: '#6b7280' }}>
          Загрузка операций с сервера...
        </div>
      )}

      <section className="ft-cards">
        <div className="ft-card ft-card-dark">
          <div className="ft-card-label">
            <Wallet size={16} /> Баланс
          </div>
          <p className="ft-card-value">
            {summary.balance.toLocaleString('ru-RU')} сом
          </p>
        </div>

        <div className="ft-card">
          <div className="ft-card-label ft-green">
            <TrendingUp size={16} /> Доходы
          </div>
          <p className="ft-card-value">
            +{summary.income.toLocaleString('ru-RU')} сом
          </p>
        </div>

        <div className="ft-card">
          <div className="ft-card-label ft-red">
            <TrendingDown size={16} /> Расходы
          </div>
          <p className="ft-card-value">
            -{summary.expense.toLocaleString('ru-RU')} сом
          </p>
        </div>
      </section>

      <section className="ft-panel">
        <div className="ft-goal-top">
          <span className="ft-panel-title">
            Цель накопления ({summary.goalPercent}%)
          </span>
          <input
            type="number"
            min={1000}
            step={1000}
            value={goalAmount}
            onChange={(e) => setGoalAmount(Number(e.target.value) || 0)}
            className="ft-input ft-goal-input"
            aria-label="Сумма цели"
          />
        </div>
        <div className="ft-progress-track">
          <div
            className="ft-progress-fill"
            style={{ width: `${summary.goalPercent}%` }}
          />
        </div>
      </section>

      <form onSubmit={handleSubmit} className="ft-panel ft-form">
        <select
          value={type}
          onChange={(e) => setType(e.target.value as TransactionType)}
          className="ft-input"
        >
          <option value="income">Доход</option>
          <option value="expense">Расход</option>
        </select>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Описание операции..."
          className="ft-input"
          required
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="ft-input"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={1}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Сумма (сом)"
          className="ft-input"
          required
        />

        <button type="submit" className="ft-btn">
          <Plus size={16} /> Добавить
        </button>
      </form>

      <section className="ft-panel">
        <div className="ft-list-head">
          <h2 className="ft-panel-title">Операции ({visibleItems.length})</h2>
          <div className="ft-tabs">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="ft-input"
              aria-label="Фильтр по категории"
            >
              <option value="all">Все категории</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`ft-tab ${filter === 'all' ? 'active' : ''}`}
            >
              Все
            </button>
            <button
              type="button"
              onClick={() => setFilter('income')}
              className={`ft-tab ${filter === 'income' ? 'active' : ''}`}
            >
              Доходы
            </button>
            <button
              type="button"
              onClick={() => setFilter('expense')}
              className={`ft-tab ${filter === 'expense' ? 'active' : ''}`}
            >
              Расходы
            </button>
          </div>
        </div>

        <div className="ft-list">
          {visibleItems.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <div key={item.id} className="ft-row">
                {isEditing ? (
                  <div className="ft-form" style={{ width: '100%', display: 'grid', gap: 8 }}>
                    <select
                      value={editType}
                      onChange={(e) =>
                        setEditType(e.target.value as TransactionType)
                      }
                      className="ft-input"
                    >
                      <option value="income">Доход</option>
                      <option value="expense">Расход</option>
                    </select>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="ft-input"
                    />
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="ft-input"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="ft-input"
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="ft-del"
                        aria-label="Отменить"
                      >
                        <X size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => saveEdit(item.id)}
                        className="ft-btn"
                        aria-label="Сохранить"
                      >
                        <Check size={16} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="ft-row-title">{item.title}</p>
                      <p className="ft-row-meta">
                        {item.category} • {item.date}
                      </p>
                    </div>
                    <div className="ft-row-right">
                      <span
                        className={`ft-amount ${
                          item.type === 'income' ? 'ft-green' : 'ft-red'
                        }`}
                      >
                        {item.type === 'income' ? '+' : '-'}
                        {item.amount.toLocaleString('ru-RU')} сом
                      </span>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="ft-del"
                        aria-label="Редактировать операцию"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTransaction(item.id)}
                        className="ft-del"
                        aria-label="Удалить операцию"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {categoryStats.length > 0 && (
        <section className="ft-panel">
          <h2 className="ft-panel-title">Расходы по категориям</h2>
          <div className="ft-list">
            {categoryStats.map((cat) => (
              <div key={cat.name} className="ft-cat-row">
                <div className="ft-goal-top">
                  <span className="ft-row-title">{cat.name}</span>
                  <span className="ft-row-meta">
                    {cat.total.toLocaleString('ru-RU')} сом ({cat.percent}%)
                  </span>
                </div>
                <div className="ft-progress-track">
                  <div
                    className="ft-progress-fill ft-progress-expense"
                    style={{ width: `${cat.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>

  );
}
