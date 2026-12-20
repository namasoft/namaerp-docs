const TEXTS = {
  en: {title: 'Invoice export', from: 'From', to: 'To', download: 'Download as CSV', email: 'Email it to me', send: 'Send to the accountant',
    emailed: (count, addresses) => addresses.length ? `${count} invoices will be sent to ${addresses.join(', ')}` : 'You have no email address in Nama',
    sent: (count, reference) => `${count} invoices were sent, reference ${reference}`},
  ar: {title: 'تصدير الفواتير', from: 'من', to: 'إلى', download: 'تنزيل ملف CSV', email: 'أرسله إلى بريدي', send: 'إرسال إلى المحاسب',
    emailed: (count, addresses) => addresses.length ? `سيتم إرسال ${count} فاتورة إلى ${addresses.join('، ')}` : 'ليس لك بريد إلكتروني في نما',
    sent: (count, reference) => `تم إرسال ${count} فاتورة، المرجع ${reference}`}
};
const text = TEXTS[nama.baseLang];
const byId = id => document.getElementById(id);
const twoDigits = n => String(n).padStart(2, '0');
const namaDate = date => `${twoDigits(date.getDate())}-${twoDigits(date.getMonth() + 1)}-${date.getFullYear()}`;
const today = new Date();
const period = {fromDate: namaDate(new Date(today.getFullYear(), today.getMonth(), 1)), toDate: namaDate(today)};

const run = (action, show) => async () => {
  nama.ui.busy(true);
  try {
    show(await nama.app.call('invoices', {action, ...period}));
  } catch (e) {
    nama.ui.toast(e.message, 'error');
  } finally {
    nama.ui.busy(false);
  }
};

/** A text answer arrives without the byte order mark of the file. Excel needs it to read Arabic. */
function saveFile(csv) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], {type: 'text/csv'}));
  link.download = `invoices ${period.fromDate} ${period.toDate}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function showPeriod() {
  byId('from').textContent = `${text.from}: ${period.fromDate}`;
  byId('to').textContent = `${text.to}: ${period.toDate}`;
}

const pick = field => async () => {
  period[field] = await nama.ui.pickDate({value: period[field]}) || period[field];
  showPeriod();
};

document.documentElement.lang = nama.lang;
document.documentElement.dir = nama.dir;
document.title = text.title;
for (const id of ['title', 'download', 'email', 'send']) byId(id).textContent = text[id];
byId('from').onclick = pick('fromDate');
byId('to').onclick = pick('toDate');
byId('download').onclick = run('download', saveFile);
byId('email').onclick = run('email', answer => nama.ui.toast(text.emailed(answer.count, answer.addresses)));
byId('send').onclick = run('send', answer => nama.ui.toast(text.sent(answer.count, answer.reference)));
showPeriod();
