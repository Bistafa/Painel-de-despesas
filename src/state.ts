import type { Categoria, Despesa } from './types';
import { createExpenseId } from './utils/format';

export const CATEGORIES: Categoria[] = ['alimento', 'transporte', 'lazer', 'saúde', 'outros'];
const STORAGE_KEY = 'expense-dashboard-state';

function loadExpenses(): Despesa[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);

    if (!storedValue) {
      return [];
    }

    const parsed = JSON.parse(storedValue) as Despesa[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveExpenses(expenses: Despesa[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    // Ignorar falhas de armazenamento ao manter o comportamento simples.
  }
}

const expenses: Despesa[] = loadExpenses();

export function getExpenses(): Despesa[] {
  return [...expenses];
}

export function addExpense(input: { titulo: string; valor: number; categoria: Categoria }): Despesa {
  const expense: Despesa = {
    id: createExpenseId(),
    titulo: input.titulo,
    valor: input.valor,
    categoria: input.categoria,
  };

  expenses.push(expense);
  saveExpenses(expenses);
  return expense;
}

export function removeExpense(id: string): boolean {
  const index = expenses.findIndex((expense) => expense.id === id);

  if (index === -1) {
    return false;
  }

  expenses.splice(index, 1);
  saveExpenses(expenses);
  return true;
}

export function getSummary(): { total: number; totals: Record<Categoria, number> } {
  const totals = CATEGORIES.reduce<Record<Categoria, number>>((accumulator, category) => {
    accumulator[category] = 0;
    return accumulator;
  }, {} as Record<Categoria, number>);

  const total = expenses.reduce((sum, expense) => sum + expense.valor, 0);

  expenses.forEach((expense) => {
    totals[expense.categoria] += expense.valor;
  });

  return { total, totals };
}
