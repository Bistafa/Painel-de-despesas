import type { Categoria, Despesa } from './types';
import { formatCurrency } from './utils/format';

const categoryLabels: Record<Categoria, string> = {
  alimento: 'Alimento',
  transporte: 'Transporte',
  lazer: 'Lazer',
  saúde: 'Saúde',
  outros: 'Outros',
};

export function renderFeedback(container: HTMLElement | null, message: string, type: 'success' | 'error' | ''): void {
  if (!container) {
    return;
  }

  container.textContent = message;
  container.className = `form-message${type ? ` ${type}` : ''}`;
}

export function renderExpenseList(container: HTMLUListElement, expenses: Despesa[]): void {
  container.innerHTML = '';

  if (expenses.length === 0) {
    const emptyState = document.createElement('li');
    emptyState.className = 'empty-state';
    emptyState.textContent = 'Nenhuma despesa cadastrada ainda.';
    container.appendChild(emptyState);
    return;
  }

  const fragment = document.createDocumentFragment();

  expenses.forEach((expense) => {
    const item = document.createElement('li');
    item.className = 'expense-item';

    const content = document.createElement('div');
    content.className = 'expense-content';

    const title = document.createElement('h3');
    title.className = 'expense-title';
    title.textContent = expense.titulo;

    const meta = document.createElement('div');
    meta.className = 'expense-meta';

    const value = document.createElement('span');
    value.className = 'expense-value';
    value.textContent = formatCurrency(expense.valor);

    const badge = document.createElement('span');
    badge.className = 'expense-badge';
    badge.textContent = categoryLabels[expense.categoria];

    meta.append(value, badge);
    content.append(title, meta);

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'remove-button';
    removeButton.dataset.removeId = expense.id;
    removeButton.textContent = 'Remover';

    item.append(content, removeButton);
    fragment.appendChild(item);
  });

  container.appendChild(fragment);
}

export function updateSummary(
  totalElement: HTMLElement,
  categoryElements: Record<Categoria, HTMLElement>,
  summary: { total: number; totals: Record<Categoria, number> },
): void {
  totalElement.textContent = formatCurrency(summary.total);

  Object.entries(summary.totals).forEach(([category, value]) => {
    const key = category as Categoria;
    categoryElements[key].textContent = formatCurrency(value);
  });
}
