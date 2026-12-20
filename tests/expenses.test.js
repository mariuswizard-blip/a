import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, createExpense, summarizeExpenses } from '../src/expenses.js';

test('are exact cele patru categorii solicitate', () => {
  assert.deepEqual(
    CATEGORIES.map(({ id, label }) => ({ id, label })),
    [
      { id: 'casa', label: 'Casă' },
      { id: 'copil', label: 'Copil' },
      { id: 'masina', label: 'Mașină' },
      { id: 'altele', label: 'Altele' },
    ],
  );
});

test('creează o cheltuială normalizată', () => {
  const expense = createExpense(
    {
      description: '  Factură curent  ',
      amount: '12.345',
      category: 'casa',
      date: '2026-05-20',
    },
    'expense-1',
  );

  assert.deepEqual(expense, {
    id: 'expense-1',
    description: 'Factură curent',
    amount: 12.35,
    category: 'casa',
    date: '2026-05-20',
  });
});

test('validează descrierea, suma, categoria și data', () => {
  const valid = {
    description: 'Cheltuială',
    amount: 10,
    category: 'altele',
    date: '2026-05-20',
  };

  assert.throws(() => createExpense({ ...valid, description: ' ' }), /Descrierea/);
  assert.throws(() => createExpense({ ...valid, amount: 0 }), /Suma/);
  assert.throws(() => createExpense({ ...valid, amount: 'abc' }), /Suma/);
  assert.throws(() => createExpense({ ...valid, category: ' necunoscută' }), /categorie/);
  assert.throws(() => createExpense({ ...valid, date: '2026-02-30' }), /Data/);
});

test('raportează totalul general și totalurile pe categorii', () => {
  const expenses = [
    createExpense(
      { description: 'Curent', amount: 100, category: 'casa', date: '2026-01-01' },
      'expense-1',
    ),
    createExpense(
      { description: 'Jucărie', amount: 50.25, category: 'copil', date: '2026-01-02' },
      'expense-2',
    ),
    createExpense(
      { description: 'Apă', amount: 20, category: 'casa', date: '2026-01-03' },
      'expense-3',
    ),
  ];

  const report = summarizeExpenses(expenses);

  assert.equal(report.total, 170.25);
  assert.equal(report.count, 3);
  assert.deepEqual(
    report.byCategory.map(({ id, total, count }) => ({ id, total, count })),
    [
      { id: 'casa', total: 120, count: 2 },
      { id: 'copil', total: 50.25, count: 1 },
      { id: 'masina', total: 0, count: 0 },
      { id: 'altele', total: 0, count: 0 },
    ],
  );
});

test('evita erorile de zecimale la însumare', () => {
  const expenses = [0.1, 0.2].map((amount, index) =>
    createExpense(
      { description: `Cheltuială ${index}`, amount, category: 'masina', date: '2026-01-01' },
      `expense-${index}`,
    ),
  );

  assert.equal(summarizeExpenses(expenses).total, 0.3);
});

test('returnează un raport gol pentru lista goală', () => {
  const report = summarizeExpenses([]);

  assert.equal(report.total, 0);
  assert.equal(report.count, 0);
  assert.ok(report.byCategory.every(({ total, count }) => total === 0 && count === 0));
});
