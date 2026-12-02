import React, { useEffect, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
  ExpenseFormValues,
} from '../types/expense';
import {
  ExpenseValidationErrors,
  getTodayIsoDate,
  validateExpenseForm,
} from '../utils/formatters';

interface ExpenseFormProps {
  /** When set, the form switches to Edit mode prefilled with this expense */
  editingExpense: Expense | null;
  /** Called with validated form values on create or update */
  onSave: (values: {
    title: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    note: string;
  }) => void;
  /** Cancels editing mode and resets the form */
  onCancelEdit: () => void;
  /** Ref forwarded to the title input for programmatic focus */
  titleInputRef: React.RefObject<HTMLInputElement | null>;
}

function getEmptyValues(): ExpenseFormValues {
  return {
    title: '',
    amount: '',
    category: 'Food',
    date: getTodayIsoDate(),
    note: '',
  };
}

/**
 * Form card for creating a new expense or updating an existing one.
 * Includes client-side validation for non-empty titles and positive amounts.
 */
export function ExpenseForm({
  editingExpense,
  onSave,
  onCancelEdit,
  titleInputRef,
}: ExpenseFormProps) {
  const [values, setValues] = useState<ExpenseFormValues>(getEmptyValues);
  const [errors, setErrors] = useState<ExpenseValidationErrors>({});

  // Sync form fields whenever editingExpense changes
  useEffect(() => {
    if (editingExpense) {
      setValues({
        title: editingExpense.title,
        amount: String(editingExpense.amount),
        category: editingExpense.category,
        date: editingExpense.date,
        note: editingExpense.note ?? '',
      });
      setErrors({});
      titleInputRef.current?.focus();
    } else {
      setValues(getEmptyValues());
      setErrors({});
    }
  }, [editingExpense, titleInputRef]);

  const handleFieldChange = <K extends keyof ExpenseFormValues>(
    field: K,
    value: ExpenseFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Clear the field-specific error as soon as the user adjusts it
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateExpenseForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSave({
      title: values.title.trim(),
      amount: Math.round(Number(values.amount) * 100) / 100,
      category: values.category,
      date: values.date,
      note: values.note.trim(),
    });

    // Reset form only after creating a new entry; App clears editingExpense on update
    if (!editingExpense) {
      setValues(getEmptyValues());
      setErrors({});
    }
  };

  const isEditing = editingExpense !== null;

  return (
    <section
      id="expense-form"
      aria-labelledby="expense-form-heading"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <h2
            id="expense-form-heading"
            className="text-lg font-semibold text-slate-900 tracking-tight"
          >
            {isEditing ? 'Edit expense' : 'Add expense'}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {isEditing
              ? 'Update the details below and save your changes.'
              : 'Record a new purchase, bill, or trip cost.'}
          </p>
        </div>

        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Title Field */}
        <div>
          <label
            htmlFor="expense-title"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Title <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="expense-title"
            name="title"
            type="text"
            value={values.title}
            onChange={(e) => handleFieldChange('title', e.target.value)}
            placeholder="e.g., Groceries, Train ticket, Electric bill"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'expense-title-error' : undefined}
            className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
              errors.title
                ? 'border-rose-500 focus:border-rose-600'
                : 'border-slate-300 focus:border-blue-600'
            }`}
          />
          {errors.title && (
            <p id="expense-title-error" role="alert" className="mt-1.5 text-xs text-rose-600">
              {errors.title}
            </p>
          )}
        </div>

        {/* Amount & Category Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="expense-amount"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Amount ($) <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <input
              id="expense-amount"
              name="amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              value={values.amount}
              onChange={(e) => handleFieldChange('amount', e.target.value)}
              placeholder="0.00"
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
              className={`w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
                errors.amount
                  ? 'border-rose-500 focus:border-rose-600'
                  : 'border-slate-300 focus:border-blue-600'
              }`}
            />
            {errors.amount && (
              <p id="expense-amount-error" role="alert" className="mt-1.5 text-xs text-rose-600">
                {errors.amount}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="expense-category"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Category
            </label>
            <select
              id="expense-category"
              name="category"
              value={values.category}
              onChange={(e) =>
                handleFieldChange('category', e.target.value as ExpenseCategory)
              }
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 transition-colors focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
            >
              {EXPENSE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date Field */}
        <div>
          <label
            htmlFor="expense-date"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Date <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <input
            id="expense-date"
            name="date"
            type="date"
            value={values.date}
            onChange={(e) => handleFieldChange('date', e.target.value)}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'expense-date-error' : undefined}
            className={`w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border bg-white text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
              errors.date
                ? 'border-rose-500 focus:border-rose-600'
                : 'border-slate-300 focus:border-blue-600'
            }`}
          />
          {errors.date && (
            <p id="expense-date-error" role="alert" className="mt-1.5 text-xs text-rose-600">
              {errors.date}
            </p>
          )}
        </div>

        {/* Optional Note Field */}
        <div>
          <label
            htmlFor="expense-note"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Note <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <textarea
            id="expense-note"
            name="note"
            rows={2}
            value={values.note}
            onChange={(e) => handleFieldChange('note', e.target.value)}
            placeholder="Add context, vendor, or receipt details..."
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 resize-none transition-colors focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        {/* Form Actions */}
        <div className="pt-2 flex items-center gap-3">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {isEditing ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                Save changes
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add expense
              </>
            )}
          </button>

          {isEditing && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
