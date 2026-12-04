import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { Transaction } from '../data/transactions';

export type ExportFormat = 'pdf' | 'csv' | 'xls';
export type ExportPeriod = 'weekly' | 'monthly' | 'yearly' | 'all';

const monthIndexes: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
  Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
};

function parseTransactionDate(value: string) {
  const match = /^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/.exec(value);
  if (match && monthIndexes[match[2]] !== undefined) {
    return new Date(Number(match[3]), monthIndexes[match[2]], Number(match[1]));
  }
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) ? parsed : null;
}

export const exportPeriodLabel: Record<ExportPeriod, string> = {
  weekly: 'This week',
  monthly: 'This month',
  yearly: 'This year',
  all: 'All transactions',
};

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: ExportPeriod,
  today = new Date(),
) {
  if (period === 'all') return [...transactions].sort(sortNewestFirst);

  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let end: Date;
  if (period === 'weekly') {
    const daysSinceMonday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - daysSinceMonday);
    end = new Date(start);
    end.setDate(end.getDate() + 7);
  } else if (period === 'monthly') {
    start.setDate(1);
    end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
  } else {
    start.setMonth(0, 1);
    end = new Date(start.getFullYear() + 1, 0, 1);
  }

  return transactions
    .filter((item) => {
      const date = parseTransactionDate(item.date);
      return date !== null && date >= start && date < end;
    })
    .sort(sortNewestFirst);
}

function sortNewestFirst(a: Transaction, b: Transaction) {
  return (parseTransactionDate(b.date)?.getTime() ?? 0) - (parseTransactionDate(a.date)?.getTime() ?? 0);
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const escapeCsv = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
const formatReportAmount = (amount: number) => `&#8377;${amount.toLocaleString('en-IN')}`;

function totals(transactions: Transaction[]) {
  return transactions.reduce(
    (summary, item) => {
      summary[item.kind] += item.amount;
      return summary;
    },
    { Income: 0, Expense: 0 },
  );
}

function createReportHtml(transactions: Transaction[], periodLabel: string) {
  const summary = totals(transactions);
  const rows = transactions.map((item) =>
    `<tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.title)}</td><td>${escapeHtml(item.category)}</td><td class="${item.kind.toLowerCase()}">${item.kind}</td><td class="amount">${formatReportAmount(item.amount)}</td></tr>`,
  ).join('');

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
@page{size:A4;margin:18mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#17264a;margin:0;font-size:11px}h1{color:#1748f5;font-size:23px;margin:0 0 7px}p{color:#768198;margin:0}.summary{display:flex;gap:14px;margin:22px 0 19px}.card{flex:1;border:1px solid #e4eaf4;border-radius:13px;padding:13px 15px;background:#fff}.card-label{color:#768198;font-weight:bold;font-size:11px}.card-value{font-size:19px;font-weight:bold;color:#19294d;margin-top:8px}.income .card-value{color:#22a66b}.expense .card-value{color:#c98a00}.caption{font-size:10px;color:#8b95a6;margin-top:4px}table{width:100%;border-collapse:collapse}th{background:#1748f5;color:#fff;text-align:left;font-size:10px}th,td{padding:9px 8px;border:1px solid #e1e7f1}tr:nth-child(even){background:#f4f7fd}.amount{text-align:right;white-space:nowrap}.income{color:#22a66b;font-weight:bold}.expense{color:#263450;font-weight:bold}.empty{text-align:center;color:#768198;padding:20px}
</style></head><body><h1>Expense Manage</h1><p>Income and expense report · ${escapeHtml(periodLabel)} · ${transactions.length} transactions</p>
<section class="summary"><div class="card income"><div class="card-label">Income</div><div class="card-value">${formatReportAmount(summary.Income)}</div><div class="caption">${periodLabel}</div></div><div class="card expense"><div class="card-label">Expenses</div><div class="card-value">${formatReportAmount(summary.Expense)}</div><div class="caption">${periodLabel}</div></div></section>
<table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Type</th><th>Amount</th></tr></thead><tbody>${rows || '<tr><td class="empty" colspan="5">No transactions for this period</td></tr>'}</tbody></table></body></html>`;
}

function createCsv(transactions: Transaction[], periodLabel: string) {
  const summary = totals(transactions);
  return [
    [escapeCsv('Expense Manage')].join(','),
    [escapeCsv('Report period'), escapeCsv(periodLabel)].join(','),
    [escapeCsv('Income total'), escapeCsv(summary.Income)].join(','),
    [escapeCsv('Expense total'), escapeCsv(summary.Expense)].join(','),
    '',
    ['Date', 'Description', 'Category', 'Type', 'Amount'].map(escapeCsv).join(','),
    ...transactions.map((item) => [item.date, item.title, item.category, item.kind, item.amount].map(escapeCsv).join(',')),
  ].join('\n');
}

async function shareFile(uri: string, mimeType: string, uti?: string) {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('File sharing is not available on this device.');
  }
  await Sharing.shareAsync(uri, { mimeType, UTI: uti, dialogTitle: 'Save your report' });
}

export async function exportTransactions(
  format: ExportFormat,
  transactions: Transaction[],
  periodLabel: string,
) {
  if (Platform.OS === 'web') {
    throw new Error('Report downloads are available in the Android and iOS app.');
  }

  if (format === 'pdf') {
    const { uri } = await Print.printToFileAsync({ html: createReportHtml(transactions, periodLabel) });
    await shareFile(uri, 'application/pdf', '.pdf');
    return;
  }

  const extension = format === 'xls' ? 'xls' : 'csv';
  const file = new File(Paths.cache, `expense-report-${Date.now()}.${extension}`);
  file.create({ overwrite: true });
  const content = format === 'xls'
    ? `\uFEFF${createReportHtml(transactions, periodLabel)}`
    : `\uFEFF${createCsv(transactions, periodLabel)}`;
  await file.write(content);
  await shareFile(
    file.uri,
    format === 'xls' ? 'application/vnd.ms-excel' : 'text/csv',
    format === 'xls' ? '.xls' : undefined,
  );
}
