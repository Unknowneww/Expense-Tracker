import { ExpenseFormValues } from '../types/expense';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats a numeric amount into a crisp USD currency string (e.g. $42.50).
 */
export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

/**
 * Formats an ISO YYYY-MM-DD date string into a readable local calendar label (e.g. Dec 2, 2026)
 * without introducing UTC offset shifts.
 */
export function formatDisplayDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;

  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);

  const localDate = new Date(year, month, day);
  if (Number.isNaN(localDate.getTime())) return isoDate;

  return localDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Returns today's local date formatted as YYYY-MM-DD for HTML date inputs.
 */
export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Generates a unique ID for newly created expenses.
 */
export function createExpenseId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `exp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export interface ExpenseValidationErrors {
  title?: string;
  amount?: string;
  date?: string;
}

/**
 * Validates expense form inputs before saving.
 * Enforces non-empty title, strictly positive numeric amount, and a valid date.
 */
export function validateExpenseForm(values: ExpenseFormValues): ExpenseValidationErrors {
  const errors: ExpenseValidationErrors = {};

  if (!values.title.trim()) {
    errors.title = 'Please enter a title for this expense.';
  } else if (values.title.trim().length > 100) {
    errors.title = 'Title must be 100 characters or fewer.';
  }

  const parsedAmount = Number(values.amount);
  if (!values.amount.trim()) {
    errors.amount = 'Please enter an amount.';
  } else if (Number.isNaN(parsedAmount) || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Amount must be a positive number greater than 0.';
  }

  if (!values.date || !/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
    errors.date = 'Please select a valid date.';
  }

  return errors;
}
