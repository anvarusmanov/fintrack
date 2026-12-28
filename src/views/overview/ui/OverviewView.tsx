import { useState, useMemo } from "react";
import { Plus, Trash2, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import {
  useTransactionStore,
  type TransactionType,
} from "../../../entities/transaction";

const CATEGORIES = [
  "Фриланс",
  "Учёба",
  "Еда",
  "Транспорт",
  "Покупки",
  "Другое",
];

export function OverviewView() {
  const { items, addTransaction, deleteTransaction } = useTransactionStore();

  const [type, setType] = useState<TransactionType>("expense");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [filter, setFilter] = useState<"all" | TransactionType>("all");
  const [goalAmount, setGoalAmount] = useState(50000);

  const summary = useMemo(() => {
    const income = items
      .filter((i) => i.type === "income")
      .reduce((acc, i) => acc + i.amount, 0);
    const expense = items
      .filter((i) => i.type === "expense")
      .reduce((acc, i) => acc + i.amount, 0);
    const balance = income - expense;
    const goalPercent =
      goalAmount > 0
        ? Math.min(100, Math.max(0, Math.round((balance / goalAmount) * 100)))
        : 0;
    return { income, expense, balance, goalPercent };
  }, [items, goalAmount]);

  const visibleItems = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((i) => i.type === filter);
  }, [items, filter]);

  const categoryStats = useMemo(() => {
    const map = new Map<string, number>();
    items
      .filter((i) => i.type === "expense")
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
    setTitle("");
    setAmount("");
  };

  return (
    <main className="ft-container">
      <header className="ft-header">
        <div>
          <h1 className="ft-title">FinTrack</h1>
          <p className="ft-subtitle">
            Личный учёт доходов, расходов и накоплений
          </p>
        </div>
      </header>

      <section className="ft-cards">
        <div className="ft-card ft-card-dark">
          <div className="ft-card-label">
            <Wallet size={16} /> Баланс
          </div>
          <p className="ft-card-value">
            {summary.balance.toLocaleString("ru-RU")} сом
          </p>
        </div>

        <div className="ft-card">
          <div className="ft-card-label ft-green">
            <TrendingUp size={16} /> Доходы
          </div>
          <p className="ft-card-value">
            +{summary.income.toLocaleString("ru-RU")} сом
          </p>
        </div>

        <div className="ft-card">
          <div className="ft-card-label ft-red">
            <TrendingDown size={16} /> Расходы
          </div>
          <p className="ft-card-value">
            -{summary.expense.toLocaleString("ru-RU")} сом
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
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`ft-tab ${filter === "all" ? "active" : ""}`}
            >
              Все
            </button>
            <button
              type="button"
              onClick={() => setFilter("income")}
              className={`ft-tab ${filter === "income" ? "active" : ""}`}
            >
              Доходы
            </button>
            <button
              type="button"
              onClick={() => setFilter("expense")}
              className={`ft-tab ${filter === "expense" ? "active" : ""}`}
            >
              Расходы
            </button>
          </div>
        </div>

        <div className="ft-list">
          {visibleItems.map((item) => (
            <div key={item.id} className="ft-row">
              <div>
                <p className="ft-row-title">{item.title}</p>
                <p className="ft-row-meta">
                  {item.category} • {item.date}
                </p>
              </div>
              <div className="ft-row-right">
                <span
                  className={`ft-amount ${
                    item.type === "income" ? "ft-green" : "ft-red"
                  }`}
                >
                  {item.type === "income" ? "+" : "-"}
                  {item.amount.toLocaleString("ru-RU")} сом
                </span>
                <button
                  type="button"
                  onClick={() => deleteTransaction(item.id)}
                  className="ft-del"
                  aria-label="Удалить операцию"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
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
