import { EXPENSE_CATEGORIES, Expense, ExpenseCategory } from '../types/expense';

const STORAGE_KEY = 'spendledger_expenses_v1';

/**
 * Type guard verifying that an unknown parsed value matches the Expense shape.
 */
function isValidExpense(item: unknown): item is Expense {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;

  const hasValidId = typeof candidate.id === 'string' && candidate.id.length > 0;
  const hasValidTitle = typeof candidate.title === 'string' && candidate.title.trim().length > 0;
  const hasValidAmount =
    typeof candidate.amount === 'number' && Number.isFinite(candidate.amount) && candidate.amount > 0;
  const hasValidCategory =
    typeof candidate.category === 'string' &&
    (EXPENSE_CATEGORIES as readonly string[]).includes(candidate.category as ExpenseCategory);
  const hasValidDate = typeof candidate.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(candidate.date);

  return hasValidId && hasValidTitle && hasValidAmount && hasValidCategory && hasValidDate;
}

/**
 * Reads persisted expenses from localStorage.
 * Safely handles unavailable storage or malformed JSON without throwing.
 */
export function loadExpenses(): Expense[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isValidExpense).map((expense) => ({
      ...expense,
      createdAt: typeof expense.createdAt === 'number' ? expense.createdAt : Date.now(),
      note: typeof expense.note === 'string' ? expense.note : '',
    }));
  } catch (error) {
    console.error('Failed to load expenses from localStorage:', error);
    return [];
  }
}

/**
 * Persists the full list of expenses to localStorage.
 */
export function saveExpenses(expenses: Expense[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (error) {
    console.error('Failed to save expenses to localStorage:', error);
  }
}
