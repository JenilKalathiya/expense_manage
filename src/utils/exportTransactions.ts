import { Alert, Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { formatCurrency, transactions } from '../data/transactions';

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const rows = transactions
  .map((item) => `<tr><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.title)}</td><td>${escapeHtml(item.category)}</td><td>${item.kind}</td><td>${formatCurrency(item.amount)}</td></tr>`)
  .join('');

const reportHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
body{font-family:Arial,sans-serif;color:#182447;padding:24px}h1{color:#1748F5}p{color:#66718e}
table{width:100%;border-collapse:collapse;margin-top:20px}th{background:#1748F5;color:white;text-align:left}
th,td{padding:10px;border:1px solid #e4e9f5}tr:nth-child(even){background:#f6f8ff}
</style></head><body><h1>Expense Manage</h1><p>Income and expense report · November 2026</p>
<table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Type</th><th>Amount</th></tr></thead>
<tbody>${rows}</tbody></table></body></html>`;

const csvContent = [
  'Date,Description,Category,Type,Amount',
  ...transactions.map((item) =>
    [item.date, item.title, item.category, item.kind, item.amount]
      .map((field) => `"${String(field).replace(/"/g, '""')}"`)
      .join(','),
  ),
].join('\n');

async function shareFile(uri: string, mimeType: string, uti?: string) {
  if (!(await Sharing.isAvailableAsync())) {
    Alert.alert('Sharing unavailable', 'File sharing is not available on this device.');
    return;
  }
  await Sharing.shareAsync(uri, { mimeType, UTI: uti, dialogTitle: 'Save your report' });
}

export async function exportTransactions(format: 'pdf' | 'exv' | 'xls') {
  try {
    if (Platform.OS === 'web') {
      Alert.alert('Use a mobile device', 'Downloading reports is available in the Android and iOS app.');
      return;
    }

    if (format === 'pdf') {
      const { uri } = await Print.printToFileAsync({ html: reportHtml });
      await shareFile(uri, 'application/pdf', '.pdf');
      return;
    }

    const filename = `expense-report-${Date.now()}.${format}`;
    const file = new File(Paths.cache, filename);
    file.create({ overwrite: true });
    const content = format === 'xls'
      ? `\uFEFF${reportHtml}`
      : `\uFEFF${csvContent}`;
    await file.write(content);
    const mimeType = format === 'xls'
      ? 'application/vnd.ms-excel'
      : 'text/csv';
    await shareFile(file.uri, mimeType, format === 'xls' ? '.xls' : undefined);
  } catch {
    Alert.alert('Export failed', 'Could not create this report. Please try again.');
  }
}
