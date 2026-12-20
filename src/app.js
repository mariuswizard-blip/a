import { CATEGORIES, createExpense, summarizeExpenses } from './expenses.js';

const STORAGE_KEY = 'evidenta-cheltuielilor:v1';
const currencyFormatter = new Intl.NumberFormat('ro-RO', {
  style: 'currency',
  currency: 'RON',
});
const dateFormatter = new Intl.DateTimeFormat('ro-RO');
const form = document.querySelector('#expense-form');
const formMessage = document.querySelector('#form-message');
const grandTotal = document.querySelector('#grand-total');
const expenseCount = document.querySelector('#expense-count');
const categorySummary = document.querySelector('#category-summary');
const expenseRows = document.querySelector('#expense-rows');
let expenses = loadExpenses();

function loadExpenses() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveExpenses() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    return true;
  } catch {
    return false;
  }
}

function todayLocal() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function formatCurrency(value) {
  return currencyFormatter.format(value);
}

function formatDate(value) {
  return dateFormatter.format(new Date(`${value}T00:00:00`));
}

function categoryLabel(categoryId) {
  return CATEGORIES.find(({ id }) => id === categoryId)?.label ?? categoryId;
}

function countLabel(count) {
  return `${count} ${count === 1 ? 'cheltuială' : 'cheltuieli'}`;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined) {
    element.textContent = text;
  }

  return element;
}

function showMessage(message, state) {
  formMessage.textContent = message;
  formMessage.dataset.state = state;
}

function renderCategorySummary(summary) {
  categorySummary.replaceChildren();

  for (const category of summary.byCategory) {
    const card = createElement('article', 'category-card');
    card.append(
      createElement('h3', '', category.label),
      createElement('p', 'category-total', formatCurrency(category.total)),
      createElement('p', 'category-count', countLabel(category.count)),
    );
    categorySummary.append(card);
  }
}

function renderExpenseRows() {
  expenseRows.replaceChildren();

  if (expenses.length === 0) {
    const row = document.createElement('tr');
    const cell = createElement('td', 'empty-state', 'Nicio cheltuială adăugată încă.');
    cell.colSpan = 4;
    row.append(cell);
    expenseRows.append(row);
    return;
  }

  const sortedExpenses = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  for (const expense of sortedExpenses) {
    const row = document.createElement('tr');
    row.append(
      createElement('td', '', formatDate(expense.date)),
      createElement('td', '', expense.description),
      createElement('td', '', categoryLabel(expense.category)),
      createElement('td', '', formatCurrency(expense.amount)),
    );
    expenseRows.append(row);
  }
}

function render() {
  const summary = summarizeExpenses(expenses);
  grandTotal.textContent = formatCurrency(summary.total);
  expenseCount.textContent = countLabel(summary.count);
  renderCategorySummary(summary);
  renderExpenseRows();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  try {
    const data = new FormData(form);
    const expense = createExpense({
      description: data.get('description'),
      amount: data.get('amount'),
      category: data.get('category'),
      date: data.get('date'),
    });

    expenses.push(expense);
    const saved = saveExpenses();
    form.reset();
    form.elements.date.value = todayLocal();
    showMessage(
      saved
        ? 'Cheltuiala a fost adăugată.'
        : 'Cheltuiala a fost adăugată, dar nu a putut fi salvată în browser.',
      saved ? 'success' : 'error',
    );
    render();
    form.elements.description.focus();
  } catch (error) {
    showMessage(
      error instanceof Error ? error.message : 'Cheltuiala nu a putut fi adăugată.',
      'error',
    );
  }
});

form.elements.date.value = todayLocal();
render();
