const TEXTS = {
  en: {title: 'Sales board', from: 'From', to: 'To', branches: 'Sales by branch', invoices: 'Latest invoices', branch: 'Branch', count: 'Invoices',
    net: 'Net value', code: 'Invoice', date: 'Date', customer: 'Customer', all: 'all branches', empty: 'No invoices in this period'},
  ar: {title: 'لوحة المبيعات', from: 'من', to: 'إلى', branches: 'المبيعات حسب الفرع', invoices: 'أحدث الفواتير', branch: 'الفرع', count: 'عدد الفواتير',
    net: 'الصافي', code: 'الفاتورة', date: 'التاريخ', customer: 'العميل', all: 'كل الفروع', empty: 'لا توجد فواتير في هذه الفترة'}
};
const text = TEXTS[nama.baseLang];
const byId = id => document.getElementById(id);
const nameOf = (row, prefix) => (nama.baseLang === 'ar' ? row[prefix + 'Name1'] : row[prefix + 'Name2']) || row[prefix + 'Name1'] || row[prefix + 'Name2'] || '';
const money = value => Number(value || 0).toLocaleString('en', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const twoDigits = n => String(n).padStart(2, '0');
const namaDate = date => `${twoDigits(date.getDate())}-${twoDigits(date.getMonth() + 1)}-${date.getFullYear()}`;

const today = new Date();
const filter = {fromDate: namaDate(new Date(today.getFullYear(), today.getMonth(), 1)), toDate: namaDate(today), branchCode: null};

function cell(row, value, className = '') {
  const td = row.insertCell();
  td.className = className;
  if (value instanceof Node) td.append(value);
  else td.textContent = value;
}

function fillTable(table, headers, rows, fillRow) {
  table.replaceChildren();
  const head = table.createTHead().insertRow();
  for (const header of headers) {
    const th = document.createElement('th');
    th.textContent = header;
    head.append(th);
  }
  const body = table.createTBody();
  for (const row of rows) fillRow(body.insertRow(), row);
  if (!rows.length) cell(body.insertRow(), text.empty, 'muted');
}

function showBranches(branches) {
  const highest = Math.max(...branches.map(b => b.netValue), 1);
  fillTable(byId('branches'), [text.branch, text.count, text.net, ''], branches, (tr, branch) => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.width = Math.max(branch.netValue / highest * 100, 0) + '%';
    cell(tr, nameOf(branch, 'branch'));
    cell(tr, branch.invoices, 'number');
    cell(tr, money(branch.netValue), 'number');
    cell(tr, bar, 'bar-cell');
    tr.className = 'link';
    tr.onclick = () => {
      filter.branchCode = filter.branchCode === branch.branchCode ? null : branch.branchCode;
      load(filter.branchCode ? nameOf(branch, 'branch') : text.all);
    };
  });
}

function showInvoices(invoices, branchName) {
  byId('invoicesTitle').textContent = `${text.invoices} (${branchName})`;
  fillTable(byId('invoices'), [text.code, text.date, text.customer, text.net], invoices, (tr, invoice) => {
    cell(tr, invoice.code);
    cell(tr, invoice.valueDate);
    cell(tr, nameOf(invoice, 'customer'));
    cell(tr, money(invoice.netValue), 'number');
    tr.className = 'link';
    tr.onclick = () => nama.openRecord('SalesInvoice', invoice.id);
  });
}

async function load(branchName = text.all) {
  byId('from').textContent = `${text.from}: ${filter.fromDate}`;
  byId('to').textContent = `${text.to}: ${filter.toDate}`;
  try {
    const [branches, invoices] = await Promise.all([nama.app.call('by-branch', filter), nama.app.call('invoices', filter)]);
    showBranches(branches);
    showInvoices(invoices, branchName);
  } catch (e) {
    nama.ui.toast(e.message, 'error');
  }
}

async function pick(field) {
  const picked = await nama.ui.pickDate({value: filter[field]});
  if (!picked) return;                       // cancelled, or the field was emptied
  filter[field] = picked;
  filter.branchCode = null;
  load();
}

document.documentElement.lang = nama.lang;
document.documentElement.dir = nama.dir;
byId('title').textContent = document.title = text.title;
byId('branchesTitle').textContent = text.branches;
byId('from').onclick = () => pick('fromDate');
byId('to').onclick = () => pick('toDate');
load();
