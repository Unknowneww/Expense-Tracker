import { Pencil, Receipt, Search, Trash2, X } from 'lucide-react';
import {
  CATEGORY_STYLES,
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
} from '../types/expense';
import { formatCurrency, formatDisplayDate } from '../utils/formatters';

interface ExpenseListProps {
  /** Filtered and sorted expenses to render */
  expenses: Expense[];
  /** Total count of all expenses (used to distinguish empty ledger vs empty search) */
  totalExpenseCount: number;
  /** Current search text */
  searchQuery: string;
  /** Update search text */
  onSearchChange: (query: string) => void;
  /** Currently selected category filter */
  selectedCategory: ExpenseCategory | 'All';
  /** Update category filter */
  onCategoryChange: (category: ExpenseCategory | 'All') => void;
  /** ID of the expense currently loaded into the form for editing */
  editingExpenseId: string | null;
  /** Trigger editing of an expense */
  onEdit: (expense: Expense) => void;
  /** Request deletion confirmation for an expense */
  onRequestDelete: (expense: Expense) => void;
  /** Focus the Add Expense form from the empty state */
  onFocusForm: () => void;
}

/**
 * Displays the searchable, filterable list of expenses sorted newest first,
 * complete with color-coded category badges, edit/delete actions, and empty states.
 */
export function ExpenseList({
  expenses,
  totalExpenseCount,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  editingExpenseId,
  onEdit,
  onRequestDelete,
  onFocusForm,
}: ExpenseListProps) {
  const filteredTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
  const hasActiveFilters = searchQuery.trim().length > 0 || selectedCategory !== 'All';

  const handleClearFilters = () => {
    onSearchChange('');
    onCategoryChange('All');
  };

  return (
    <section
      id="transactions"
      aria-labelledby="transactions-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Header & Filter Controls */}
      <div className="p-6 border-b border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2
              id="transactions-heading"
              className="text-lg font-semibold text-slate-900 tracking-tight"
            >
              Expenses
            </h2>
            <p className="text-sm text-slate-500">
              Sorted by newest first
              {hasActiveFilters && totalExpenseCount > 0 && (
                <span className="tabular-nums">
                  {' '}
                  · Showing {expenses.length} of {totalExpenseCount} ({formatCurrency(filteredTotal)})
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Search Input + Category Filter Tabs */}
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by title or note..."
              aria-label="Search expenses"
              className="w-full pl-10 pr-10 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Interactive Category Filter Segmented Control */}
          <div
            role="group"
            aria-label="Filter by category"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(['All', ...EXPENSE_CATEGORIES] as const).map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  aria-pressed={isActive}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty States */}
      {totalExpenseCount === 0 ? (
        <div className="px-6 py-16 text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-4">
            <Receipt className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">No expenses recorded yet</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1.5 mb-6">
            Add your first expense using the form to start tracking your spending across
            categories.
          </p>
          <button
            type="button"
            onClick={onFocusForm}
            className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Add your first expense
          </button>
        </div>
      ) : expenses.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <h3 className="text-base font-semibold text-slate-900">No matching expenses</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1.5 mb-5">
            Try adjusting your search query or switching to a different category filter.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th scope="col" className="py-3 pl-6 pr-3 whitespace-nowrap">
                    Date
                  </th>
                  <th scope="col" className="py-3 px-3">
                    Expense
                  </th>
                  <th scope="col" className="py-3 px-3 whitespace-nowrap">
                    Category
                  </th>
                  <th scope="col" className="py-3 px-3 text-right whitespace-nowrap">
                    Amount
                  </th>
                  <th scope="col" className="py-3 pl-3 pr-6 text-right whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {expenses.map((expense) => {
                  const categoryStyle = CATEGORY_STYLES[expense.category];
                  const isBeingEdited = editingExpenseId === expense.id;

                  return (
                    <tr
                      key={expense.id}
                      className={`transition-colors ${
                        isBeingEdited ? 'bg-blue-50/50' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-3.5 pl-6 pr-3 text-slate-500 font-mono text-xs tabular-nums whitespace-nowrap align-top">
                        {formatDisplayDate(expense.date)}
                      </td>
                      <td className="py-3.5 px-3 align-top max-w-xs">
                        <p className="font-medium text-slate-900 break-words">
                          {expense.title}
                        </p>
                        {expense.note && (
                          <p className="text-xs text-slate-500 mt-0.5 break-words">
                            {expense.note}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-md border ${categoryStyle.badgeClasses}`}
                        >
                          {categoryStyle.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right font-semibold text-slate-900 font-mono tabular-nums whitespace-nowrap align-top">
                        {formatCurrency(expense.amount)}
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-right whitespace-nowrap align-top">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit(expense)}
                            aria-label={`Edit ${expense.title}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDelete(expense)}
                            aria-label={`Delete ${expense.title}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:text-rose-800 hover:bg-rose-50 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked List View */}
          <ul className="md:hidden divide-y divide-slate-100">
            {expenses.map((expense) => {
              const categoryStyle = CATEGORY_STYLES[expense.category];
              const isBeingEdited = editingExpenseId === expense.id;

              return (
                <li
                  key={expense.id}
                  className={`p-4 space-y-2.5 transition-colors ${
                    isBeingEdited ? 'bg-blue-50/50' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 break-words">
                        {expense.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md border ${categoryStyle.badgeClasses}`}
                        >
                          {categoryStyle.label}
                        </span>
                        <span className="text-xs text-slate-500 font-mono tabular-nums">
                          {formatDisplayDate(expense.date)}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums shrink-0">
                      {formatCurrency(expense.amount)}
                    </p>
                  </div>

                  {expense.note && (
                    <p className="text-xs text-slate-500 break-words">{expense.note}</p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onEdit(expense)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(expense)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
