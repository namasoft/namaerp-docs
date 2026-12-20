const TEXTS = {
  en: {title: 'My leave requests', request: 'New request', type: 'Leave type', start: 'First day', back: 'Return date', remarks: 'Remarks', send: 'Send',
    draft: 'Save as draft', list: 'My requests', code: 'Request', status: 'Status', remove: 'Delete', sure: 'Delete this request?', none: 'No requests yet',
    waiting: code => `${code} was sent and waits for approval`, saved: code => `${code} was saved`},
  ar: {title: 'طلبات إجازاتي', request: 'طلب جديد', type: 'نوع الإجازة', start: 'أول يوم', back: 'تاريخ العودة', remarks: 'ملاحظات', send: 'إرسال',
    draft: 'حفظ كمسودة', list: 'طلباتي', code: 'الطلب', status: 'الحالة', remove: 'حذف', sure: 'هل تريد حذف هذا الطلب؟', none: 'لا توجد طلبات بعد',
    waiting: code => `تم إرسال ${code} وهو في انتظار الموافقة`, saved: code => `تم حفظ ${code}`}
};
const REMOVABLE = ['Draft', 'ApprovalReturned', 'ApprovalRejected'];
const text = TEXTS[nama.baseLang];
const byId = id => document.getElementById(id);
const localName = (name1, name2) => (nama.baseLang === 'ar' ? name1 : name2) || name1 || name2 || '';
let statusLabels = {};

/**
 * Status 409 means that a validation asks a question: ask the user, and call again with confirmed: true when the answer is yes.
 */
async function callWithConfirmation(endpoint, body) {
  try {
    return await nama.app.call(endpoint, body);
  } catch (e) {
    if (e.status !== 409) throw e;
    return await nama.ui.confirm(e.message, {yesNo: true}) ? nama.app.call(endpoint, {...body, confirmed: true}) : null;
  }
}

async function working(work) {
  nama.ui.busy(true);
  try {
    await work();
  } catch (e) {
    nama.ui.toast(e.message, 'error');
  } finally {
    nama.ui.busy(false);
  }
}

const send = draft => working(async () => {
  if (!byId('request').reportValidity()) return;
  const answer = await callWithConfirmation('request', {
    type: byId('type').value, startDate: byId('start').value, returnDate: byId('return').value, remarks: byId('remarks').value, draft});
  if (!answer) return;
  for (const warning of answer.warnings) nama.ui.toast(warning, 'warning');
  nama.ui.toast(answer.waitingForApproval ? text.waiting(answer.code) : text.saved(answer.code));
  byId('request').reset();
  await loadLeaves();
});

const remove = leave => working(async () => {
  if (!await nama.ui.confirm(text.sure, {yesNo: true})) return;
  await nama.app.call('remove', {id: leave.id});
  await loadLeaves();
});

async function loadLeaves() {
  const leaves = await nama.app.call('mine');
  const table = byId('leaves');
  table.replaceChildren();
  const head = table.createTHead().insertRow();
  for (const header of [text.code, text.type, text.start, text.back, text.status, ''])
    head.append(Object.assign(document.createElement('th'), {textContent: header}));
  const body = table.createTBody();
  for (const leave of leaves) {
    const row = body.insertRow();
    for (const value of [leave.code, localName(leave.typeName1, leave.typeName2), leave.startDate, leave.returnDate, statusLabels[leave.status] ?? leave.status])
      row.insertCell().textContent = value;
    const actions = row.insertCell();
    if (REMOVABLE.includes(leave.status))
      actions.append(Object.assign(document.createElement('button'), {textContent: text.remove, onclick: () => remove(leave)}));
  }
  if (!leaves.length) body.insertRow().insertCell().textContent = text.none;
}

document.documentElement.lang = nama.lang;
document.documentElement.dir = nama.dir;
document.title = text.title;
for (const [id, label] of Object.entries({title: text.title, requestTitle: text.request, typeLabel: text.type, startLabel: text.start, returnLabel: text.back,
  remarksLabel: text.remarks, send: text.send, draft: text.draft, listTitle: text.list}))
  byId(id).textContent = label;
byId('request').onsubmit = event => {
  event.preventDefault();
  send(false);
};
byId('draft').onclick = () => send(true);

working(async () => {
  const [types, labels] = await Promise.all([nama.app.call('types'), nama.lookups.optionLabels('VacationDocument', 'documentFileStatus')]);
  statusLabels = labels;
  for (const type of types) byId('type').add(new Option(localName(type.name1, type.name2), type.code));
  await loadLeaves();
});
