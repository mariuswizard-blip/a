export const CATEGORIES = Object.freeze([
  Object.freeze({ id: 'casa', label: 'Casă' }),
  Object.freeze({ id: 'copil', label: 'Copil' }),
  Object.freeze({ id: 'masina', label: 'Mașină' }),
  Object.freeze({ id: 'altele', label: 'Altele' }),
]);

const CATEGORY_IDS = new Set(CATEGORIES.map(({ id }) => id));
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function createExpense(input, id = crypto.randomUUID()) {
  const description = typeof input.description === 'string' ? input.description.trim() : '';
  const amount = Number(input.amount);

  if (!description) {
    throw new Error('Descrierea este obligatorie.');
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Suma trebuie să fie un număr mai mare decât zero.');
  }

  if (!CATEGORY_IDS.has(input.category)) {
    throw new Error('Alege o categorie validă.');
  }

  if (!isValidDate(input.date)) {
    throw new Error('Data nu este validă.');
  }

  return {
    id,
    description,
    amount: Math.round((amount + Number.EPSILON) * 100) / 100,
    category: input.category,
    date: input.date,
  };
}

export function summarizeExpenses(expenses) {
  const categories = new Map(
    CATEGORIES.map(({ id }) => [id, { totalCents: 0, count: 0 }]),
  );
  let totalCents = 0;

  for (const expense of expenses) {
    const category = categories.get(expense.category);
    const cents = Math.round(expense.amount * 100);

    category.totalCents += cents;
    category.count += 1;
    totalCents += cents;
  }

  return {
    total: totalCents / 100,
    count: expenses.length,
    byCategory: CATEGORIES.map(({ id, label }) => ({
      id,
      label,
      total: categories.get(id).totalCents / 100,
      count: categories.get(id).count,
    })),
  };
}
