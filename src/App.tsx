/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { SummaryCards } from './components/SummaryCards';
import { Expense, ExpenseCategory } from './types/expense';
import { createExpenseId } from './utils/formatters';
import { loadExpenses, saveExpenses } from './utils/storage';

/**
 * Root Expense Tracker application.
 * Manages full CRUD state, search/category filtering, and localStorage persistence.
 */
export default function App() {
  // Initialize state lazily from localStorage so persisted entries load immediately
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses());
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'All'>('All');

  const titleInputRef = useRef<HTMLInputElement | null>(null);

  // Persist every change to localStorage
  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  // Filter by category and search text, then sort newest first
  const visibleExpenses = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return expenses
      .filter((expense) => {
        if (selectedCategory !== 'All' && expense.category !== selectedCategory) {
          return false;
        }
        if (!normalizedQuery) return true;

        const matchesTitle = expense.title.toLowerCase().includes(normalizedQuery);
        const matchesNote = (expense.note ?? '').toLowerCase().includes(normalizedQuery);
        return matchesTitle || matchesNote;
      })
      .sort((a, b) => {
        // Primary sort: date descending (YYYY-MM-DD compares lexicographically)
        if (b.date !== a.date) {
          return b.date.localeCompare(a.date);
        }
        // Secondary sort: most recently created first
        return b.createdAt - a.createdAt;
      });
  }, [expenses, searchQuery, selectedCategory]);

  /**
   * Handles both creating a new expense and updating an existing expense.
   */
  const handleSaveExpense = (values: {
    title: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    note: string;
  }) => {
    if (editingExpense) {
      setExpenses((prev) =>
        prev.map((item) =>
          item.id === editingExpense.id
            ? {
                ...item,
                title: values.title,
                amount: values.amount,
                category: values.category,
                date: values.date,
                note: values.note,
              }
            : item,
        ),
      );
      setEditingExpense(null);
      return;
    }

    const newExpense: Expense = {
      id: createExpenseId(),
      title: values.title,
      amount: values.amount,
      category: values.category,
      date: values.date,
      note: values.note,
      createdAt: Date.now(),
    };

    setExpenses((prev) => [newExpense, ...prev]);
  };

  /**
   * Loads an expense into the form for editing and scrolls it into view on small screens.
   */
  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    document.getElementById('expense-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  };

  /**
   * Confirms deletion of the pending expense and clears editing state if needed.
   */
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    setExpenses((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    if (editingExpense?.id === deleteTarget.id) {
      setEditingExpense(null);
    }
    setDeleteTarget(null);
  };

  /**
   * Resets edit mode and focuses the form title input for quick entry.
   */
  const handleFocusNewExpense = () => {
    setEditingExpense(null);
    document.getElementById('expense-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
    window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 150);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#summary"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            SpendLedger
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#summary"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Summary
            </a>
            <a
              href="#expense-form"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Log Expense
            </a>
            <a
              href="#transactions"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Transactions
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleFocusNewExpense}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              New expense
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Expense tracker
          </h1>
          <p className="text-sm text-slate-500">
            Track daily spending by category. Changes are saved automatically in your browser.
          </p>
        </div>

        {/* Top Summary: Total Spending & Per-Category Breakdown */}
        <SummaryCards
          expenses={expenses}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {/* Two-Column Workspace: Create/Edit Form + Searchable Expense List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-6">
            <ExpenseForm
              editingExpense={editingExpense}
              onSave={handleSaveExpense}
              onCancelEdit={() => setEditingExpense(null)}
              titleInputRef={titleInputRef}
            />
          </div>

          <div className="lg:col-span-8">
            <ExpenseList
              expenses={visibleExpenses}
              totalExpenseCount={expenses.length}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              editingExpenseId={editingExpense?.id ?? null}
              onEdit={handleEditExpense}
              onRequestDelete={setDeleteTarget}
              onFocusForm={handleFocusNewExpense}
            />
          </div>
        </div>
      </main>

      {/* Delete Confirmation Dialog */}
      <ConfirmDeleteModal
        expense={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
