import type { Categoria } from './types';
import { addExpense, getExpenses, getSummary, removeExpense } from './state';
import { renderExpenseList, renderFeedback, updateSummary } from './dom';

const form = document.querySelector<HTMLFormElement>('#expense-form');
const addButton = document.querySelector<HTMLButtonElement>('#add-expense-button');
const formMessage = document.querySelector<HTMLElement>('#form-message');
const titleInput = document.querySelector<HTMLInputElement>('#title');
const valueInput = document.querySelector<HTMLInputElement>('#value');
const categoryInput = document.querySelector<HTMLSelectElement>('#category');
const expenseList = document.querySelector<HTMLUListElement>('#expense-list');
const totalElement = document.querySelector<HTMLElement>('#total-value');
const categoryElements = {
  alimento: document.querySelector<HTMLElement>('#category-alimento'),
  transporte: document.querySelector<HTMLElement>('#category-transporte'),
  lazer: document.querySelector<HTMLElement>('#category-lazer'),
  saúde: document.querySelector<HTMLElement>('#category-saude'),
  outros: document.querySelector<HTMLElement>('#category-outros'),
} as Record<Categoria, HTMLElement>;

if (!form || !addButton || !formMessage || !titleInput || !valueInput || !categoryInput || !expenseList || !totalElement || Object.values(categoryElements).some((element) => !element)) {
  throw new Error('Elementos obrigatórios do formulário não foram encontrados.');
}

function submitExpense(): void {
  const formData = new FormData(form!);
  const title = String(formData.get('title') ?? '').trim();
  const value = Number.parseFloat(String(formData.get('value') ?? '').replace(',', '.'));
  const category = String(formData.get('category') ?? 'outros') as Categoria;

  if (!title || Number.isNaN(value) || value <= 0) {
    renderFeedback(formMessage, 'Preencha título e valor válidos.', 'error');
    titleInput?.focus();
    return;
  }

  addExpense({ titulo: title, valor: value, categoria: category });
  form!.reset();
  categoryInput!.value = 'alimento';
  renderFeedback(formMessage, 'Despesa adicionada com sucesso!', 'success');
  render();
}

function render(): void {
  const expenses = getExpenses();
  const summary = getSummary();

  renderExpenseList(expenseList!, expenses);
  updateSummary(totalElement!, categoryElements, summary);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  submitExpense();
});

addButton.addEventListener('click', () => {
  submitExpense();
});

expenseList.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  const button = target.closest<HTMLButtonElement>('[data-remove-id]');

  if (!button) {
    return;
  }

  const shouldRemove = window.confirm('Deseja remover esta despesa?');

  if (!shouldRemove) {
    return;
  }

  removeExpense(button.dataset.removeId ?? '');
  renderFeedback(formMessage, 'Despesa removida com sucesso.', 'success');
  render();
});

render();
