export type TransactionKind = 'Income' | 'Expense';

export type Transaction = {
  id: string;
  title: string;
  category: string;
  date: string;
  amount: number;
  kind: TransactionKind;
  budgetId?: string;
};

export const transactions: Transaction[] = [
  { id: '1', title: 'Monthly salary', category: 'Salary', date: '30 Nov 2026', amount: 68000, kind: 'Income' },
  { id: '2', title: 'Freelance project', category: 'Freelance', date: '28 Nov 2026', amount: 12500, kind: 'Income' },
  { id: '3', title: 'Groceries', category: 'Food', date: '28 Nov 2026', amount: 2450, kind: 'Expense' },
  { id: '4', title: 'House rent', category: 'Housing', date: '27 Nov 2026', amount: 18000, kind: 'Expense' },
  { id: '5', title: 'Electricity bill', category: 'Bills', date: '25 Nov 2026', amount: 1850, kind: 'Expense' },
  { id: '6', title: 'Client payment', category: 'Freelance', date: '23 Nov 2026', amount: 8200, kind: 'Income' },
  { id: '7', title: 'Fuel', category: 'Transport', date: '22 Nov 2026', amount: 1600, kind: 'Expense' },
  { id: '8', title: 'Dinner', category: 'Food', date: '20 Nov 2026', amount: 1250, kind: 'Expense' },
  { id: '9', title: 'Internet bill', category: 'Bills', date: '18 Nov 2026', amount: 999, kind: 'Expense' },
  { id: '10', title: 'Investment dividend', category: 'Investment', date: '15 Nov 2026', amount: 3200, kind: 'Income' },
  { id: '11', title: 'Health insurance', category: 'Health', date: '12 Nov 2026', amount: 2400, kind: 'Expense' },
  { id: '12', title: 'Books', category: 'Personal', date: '08 Nov 2026', amount: 780, kind: 'Expense' },
];

export const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString('en-IN')}`;

export const totalFor = (kind: TransactionKind) =>
  transactions
    .filter((transaction) => transaction.kind === kind)
    .reduce((total, transaction) => total + transaction.amount, 0);
