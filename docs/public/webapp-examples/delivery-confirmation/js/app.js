const TEXTS = {
  en: {title: 'My deliveries', none: 'Nothing to deliver', open: 'Confirm', item: 'Item', quantity: 'Quantity', delivered: 'Delivered', sign: 'Signature of the customer',
    deliver: 'Confirm the delivery', clear: 'Clear', cancel: 'Cancel', unsigned: 'The customer has to sign first', done: code => `${code} is confirmed`},
  ar: {title: 'توصيلاتي', none: 'لا توجد توصيلات', open: 'تأكيد', item: 'الصنف', quantity: 'الكمية', delivered: 'المُسلَّم', sign: 'توقيع العميل',
    deliver: 'تأكيد التسليم', clear: 'مسح', cancel: 'إلغاء', unsigned: 'يجب أن يوقع العميل أولًا', done: code => `تم تأكيد ${code}`}
};
const text = TEXTS[nama.baseLang];
const byId = id => document.getElementById(id);
const localName = (name1, name2) => (nama.baseLang === 'ar' ? name1 : name2) || name1 || name2 || '';
const create = (tag, properties) => Object.assign(document.createElement(tag), properties);
const canvas = byId('signature');
const pen = canvas.getContext('2d');
let current = null;
let signed = false;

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

async function loadDeliveries() {
  const deliveries = await nama.app.call('mine');
  byId('deliveries').replaceChildren(...deliveries.map(delivery => {
    const card = create('div', {className: 'card delivery'});
    const about = create('div');
    about.append(create('strong', {textContent: `${delivery.code} - ${localName(delivery.customerName1, delivery.customerName2)}`}),
      create('br'), create('span', {className: 'muted', textContent: delivery.valueDate + ' '}));
    if (delivery.mobile) about.append(create('a', {href: 'tel:' + delivery.mobile, textContent: delivery.mobile}));
    card.append(about, create('button', {className: 'primary', textContent: text.open, onclick: () => openDelivery(delivery)}));
    return card;
  }));
  if (!deliveries.length) byId('deliveries').append(create('div', {className: 'card muted', textContent: text.none}));
}

function openDelivery(delivery) {
  current = {id: delivery.id, lines: JSON.parse(delivery.lines || '[]')};          // a FOR JSON column arrives as text
  byId('confirmTitle').textContent = delivery.code;
  const table = byId('lines');
  table.replaceChildren();
  const head = table.createTHead().insertRow();
  for (const header of [text.item, text.quantity, text.delivered]) head.append(create('th', {textContent: header}));
  const body = table.createTBody();
  for (const line of current.lines) {
    const row = body.insertRow();
    row.insertCell().textContent = localName(line.itemName1, line.itemName2) || line.itemCode;
    row.insertCell().textContent = Number(line.quantity);
    line.input = create('input', {type: 'number', min: 0, max: line.quantity, step: 'any', value: Number(line.quantity)});
    row.insertCell().append(line.input);
  }
  clearSignature();
  byId('confirm').showModal();
}

function clearSignature() {
  pen.clearRect(0, 0, canvas.width, canvas.height);
  signed = false;
}

function draw(event) {
  if (!event.buttons) return;
  const scale = canvas.width / canvas.clientWidth;
  if (event.type === 'pointerdown') {
    pen.beginPath();
    pen.moveTo(event.offsetX * scale, event.offsetY * scale);
    return;
  }
  pen.lineTo(event.offsetX * scale, event.offsetY * scale);
  pen.lineWidth = 3;
  pen.stroke();
  signed = true;
}

const deliver = () => working(async () => {
  if (!signed) return nama.ui.toast(text.unsigned, 'warning');
  const delivered = Object.fromEntries(current.lines.map(line => [line.id, Number(line.input.value)]));
  const answer = await nama.app.call('confirm', {id: current.id, delivered, signature: canvas.toDataURL('image/png').split(',')[1]});
  byId('confirm').close();
  nama.ui.toast(text.done(answer.code));
  await loadDeliveries();
});

document.documentElement.lang = nama.lang;
document.documentElement.dir = nama.dir;
document.title = text.title;
for (const id of ['title', 'deliver', 'clear', 'cancel']) byId(id).textContent = text[id];
byId('signLabel').textContent = text.sign;
byId('deliver').onclick = deliver;
byId('clear').onclick = clearSignature;
byId('cancel').onclick = () => byId('confirm').close();
canvas.onpointerdown = canvas.onpointermove = draw;
working(loadDeliveries);
