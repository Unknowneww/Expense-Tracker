/**
 * Supported expense categories.
 */
export type ExpenseCategory = 'Food' | 'Travel' | 'Shopping' | 'Bills' | 'Other';

/**
 * Ordered list of all available expense categories for dropdowns, filters, and summaries.
 */
export const EXPENSE_CATEGORIES: readonly ExpenseCategory[] = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Other',
] as const;

/**
 * Core Expense record stored in state and persisted in localStorage.
 */
export interface Expense {
  /** Unique identifier generated on creation */
  id: string;
  /** Short descriptive name of the expense */
  title: string;
  /** Positive numeric amount */
  amount: number;
  /** Assigned category */
  category: ExpenseCategory;
  /** ISO date string in YYYY-MM-DD format */
  date: string;
  /** Optional user note */
  note?: string;
  /** Epoch timestamp (ms) used as a deterministic tie-breaker when sorting same-day entries */
  createdAt: number;
}

/**
 * Form payload used when creating or updating an expense.
 */
export interface ExpenseFormValues {
  title: string;
  amount: string;
  category: ExpenseCategory;
  date: string;
  note: string;
}

/**
 * Visual styling configuration for each category's badge and summary bar.
 */
export interface CategoryStyle {
  label: ExpenseCategory;
  badgeClasses: string;
  barClass: string;
  accentTextClass: string;
}

export const CATEGORY_STYLES: Record<ExpenseCategory, CategoryStyle> = {
  Food: {
    label: 'Food',
    badgeClasses: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    barClass: 'bg-emerald-600',
    accentTextClass: 'text-emerald-700',
  },
  Travel: {
    label: 'Travel',
    badgeClasses: 'bg-sky-50 text-sky-800 border-sky-200',
    barClass: 'bg-sky-600',
    accentTextClass: 'text-sky-700',
  },
  Shopping: {
    label: 'Shopping',
    badgeClasses: 'bg-amber-50 text-amber-800 border-amber-200',
    barClass: 'bg-amber-600',
    accentTextClass: 'text-amber-700',
  },
  Bills: {
    label: 'Bills',
    badgeClasses: 'bg-rose-50 text-rose-800 border-rose-200',
    barClass: 'bg-rose-600',
    accentTextClass: 'text-rose-700',
  },
  Other: {
    label: 'Other',
    badgeClasses: 'bg-slate-100 text-slate-700 border-slate-200',
    barClass: 'bg-slate-600',
    accentTextClass: 'text-slate-700',
  },
};
