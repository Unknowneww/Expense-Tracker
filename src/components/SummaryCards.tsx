import {
  CATEGORY_STYLES,
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
} from '../types/expense';
import { formatCurrency } from '../utils/formatters';

interface SummaryCardsProps {
  /** Full unfiltered list of expenses */
  expenses: Expense[];
  /** Currently active category filter, or 'All' */
  selectedCategory: ExpenseCategory | 'All';
  /** Callback to toggle filtering by a specific category */
  onSelectCategory: (category: ExpenseCategory | 'All') => void;
}

interface CategoryTotals {
  total: number;
  count: number;
}

/**
 * Displays overall total spending alongside a per-category summary strip.
 * Clicking a category card filters the ledger by that category.
 */
export function SummaryCards({
  expenses,
  selectedCategory,
  onSelectCategory,
}: SummaryCardsProps) {
  const totalSpending = expenses.reduce((sum, item) => sum + item.amount, 0);

  // Aggregate total spend and entry count per category
  const categoryBreakdown = EXPENSE_CATEGORIES.reduce<Record<ExpenseCategory, CategoryTotals>>(
    (acc, category) => {
      acc[category] = { total: 0, count: 0 };
      return acc;
    },
    {} as Record<ExpenseCategory, CategoryTotals>,
  );

  for (const expense of expenses) {
    categoryBreakdown[expense.category].total += expense.amount;
    categoryBreakdown[expense.category].count += 1;
  }

  return (
    <section id="summary" aria-label="Spending summary" className="space-y-4">
      {/* Total Spending Highlight + Quick Stats */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-500">Total spending</p>
          <p className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatCurrency(totalSpending)}
          </p>
        </div>

        <div className="flex items-center gap-6 sm:text-right border-t sm:border-t-0 border-slate-100 pt-4 sm:pt-0">
          <div>
            <p className="text-xs font-medium text-slate-500">Transactions</p>
            <p className="text-lg font-semibold text-slate-900 font-mono tabular-nums">
              {expenses.length}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium text-slate-500">Average</p>
            <p className="text-lg font-semibold text-slate-900 font-mono tabular-nums">
              {expenses.length > 0 ? formatCurrency(totalSpending / expenses.length) : '$0.00'}
            </p>
          </div>
        </div>
      </div>

      {/* Per-Category Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {EXPENSE_CATEGORIES.map((category) => {
          const stats = categoryBreakdown[category];
          const style = CATEGORY_STYLES[category];
          const sharePercent =
            totalSpending > 0 ? Math.round((stats.total / totalSpending) * 100) : 0;
          const isSelected = selectedCategory === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(isSelected ? 'All' : category)}
              aria-pressed={isSelected}
              className={`text-left bg-white rounded-xl p-4 border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                isSelected
                  ? 'border-slate-900 ring-1 ring-slate-900'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span
                  className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap ${style.badgeClasses}`}
                >
                  {style.label}
                </span>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  {sharePercent}%
                </span>
              </div>

              <p className="text-lg font-semibold text-slate-900 font-mono tabular-nums truncate">
                {formatCurrency(stats.total)}
              </p>

              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {stats.count} {stats.count === 1 ? 'entry' : 'entries'}
              </p>

              {/* Subtle proportional share bar */}
              <div className="mt-3 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${style.barClass}`}
                  style={{ width: `${sharePercent}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
