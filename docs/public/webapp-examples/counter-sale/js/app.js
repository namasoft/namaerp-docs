const BOOK = 'SINV';
const TERM = 'CSI';
const WALK_IN_CUSTOMER = {entityType: 'Customer', code: 'CASH', name1: 'عميل نقدي', name2: 'Cash customer'};
const PAYMENT_METHOD = 'CASH';

const TEXTS = {
  en: {title: 'Counter sale', scan: 'Scan or type an item code', item: 'Item', quantity: 'Quantity', price: 'Price', net: 'Net value', pay: total => `Pay ${total}`,
    unknown: code => `No item has the code ${code}`, saved: code => `Invoice ${code} was saved`, refused: 'Nama does not allow this change'},
  ar: {title: 'بيع مباشر', scan: 'امسح أو اكتب كود الصنف', item: 'الصنف', quantity: 'الكمية', price: 'السعر', net: 'الصافي', pay: total => `دفع ${total}`,
    unknown: code => `لا يوجد صنف بالكود ${code}`, saved: code => `تم حفظ الفاتورة ${code}`, refused: 'نما لا يسمح بهذا التغيير'}
};
const text = TEXTS[nama.baseLang];
const byId = id => document.getElementById(id);
const localName = record => (nama.baseLang === 'ar' ? record.name1 : record.name2) || record.name1 || record.name2 || record.code;
const money = value => Number(value || 0).toLocaleString('en', {minimumFractionDigits: 2, maximumFractionDigits: 2});

let customer = WALK_IN_CUSTOMER;
let basket = [];                 // {item, name, quantity, price}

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

/** Every scan prices the whole basket in one call: an offer can depend on the quantity, and the call stays fast. */
async function priceBasket() {
  const prices = await nama.lookups.itemPrices(basket.map(line => ({item: line.item, quantity: line.quantity})), {customer: customer.code, term: TERM, book: BOOK});
  prices.forEach((price, n) => {
    basket[n].price = price;
  });
  showBasket();
}

const scan = code => working(async () => {
  const [item] = await nama.app.call('item', {code});
  if (!item) return nama.ui.toast(text.unknown(code), 'error');
  const line = basket.find(other => other.item === item.code);
  if (line) line.quantity++;
  else basket.push({item: item.code, name: localName(item), quantity: 1});
  await priceBasket();
});

function showBasket() {
  const table = byId('basket');
  table.replaceChildren();
  const head = table.createTHead().insertRow();
  for (const header of [text.item, text.quantity, text.price, text.net, ''])
    head.append(Object.assign(document.createElement('th'), {textContent: header}));
  const body = table.createTBody();
  for (const line of basket) {
    const row = body.insertRow();
    row.insertCell().textContent = line.name;
    const quantity = Object.assign(document.createElement('input'), {type: 'number', min: 1, value: line.quantity});
    quantity.onchange = () => {
      line.quantity = Math.max(Number(quantity.value), 1);
      working(priceBasket);
    };
    row.insertCell().append(quantity);
    row.insertCell().textContent = line.price?.error ? line.price.error.message : money(line.price?.unitPrice);
    row.insertCell().textContent = money(line.price?.netValue);
    row.insertCell().append(Object.assign(document.createElement('button'), {textContent: '×', onclick: () => {
      basket = basket.filter(other => other !== line);
      showBasket();
    }}));
  }
  byId('customer').textContent = localName(customer);
  byId('pay').textContent = text.pay(money(basket.reduce((sum, line) => sum + (line.price?.netValue || 0), 0)));
  byId('pay').disabled = !basket.length;
}

/**
 * Builds the invoice with the logic of Nama's own screen, so its prices, offers, taxes and totals are the ones a user
 * would get by typing it. One editor call at a time, each with the record the one before answered.
 */
async function createInvoice() {
  const editor = nama.editor;
  const checked = answer => {
    if (answer.errors.length) throw new Error(answer.errors[0].message);
    if (answer.skipped) throw new Error(text.refused);
    return answer.record;
  };
  const setValue = async (invoice, field, lineIndex, assign) => {
    assign(invoice);
    return checked(await editor.fieldChanged('SalesInvoice', invoice, field, lineIndex));
  };

  let invoice = checked(await editor.newRecord('SalesInvoice', {book: {code: BOOK}, term: {code: TERM}, customer: {code: customer.code}}));
  for (const line of basket) {
    invoice = checked(await editor.addLine('SalesInvoice', invoice, 'details'));
    const i = invoice.details.length - 1;
    invoice = await setValue(invoice, 'details.item.item', i, inv => { inv.details[i].item = {item: {code: line.item}}; });
    invoice = await setValue(invoice, 'details.quantity.quantity.primeQty.value', i, inv => { inv.details[i].quantity.quantity.primeQty.value = line.quantity; });
  }
  invoice = checked(await editor.addLine('SalesInvoice', invoice, 'paymentLines'));
  const p = invoice.paymentLines.length - 1;
  invoice = await setValue(invoice, 'paymentLines.paymentMethod', p, inv => { inv.paymentLines[p].paymentMethod = {code: PAYMENT_METHOD}; });
  invoice = await setValue(invoice, 'paymentLines.paymentValue', p, inv => { inv.paymentLines[p].paymentValue = inv.money.remaining; });
  return (await editor.save('SalesInvoice', invoice)).record;
}

const pay = () => working(async () => {
  const invoice = await createInvoice();
  basket = [];
  customer = WALK_IN_CUSTOMER;
  showBasket();
  nama.ui.toast(text.saved(invoice.code));
  await nama.print({entityType: 'SalesInvoice', id: invoice.id, code: invoice.code});
});

document.documentElement.lang = nama.lang;
document.documentElement.dir = nama.dir;
byId('title').textContent = document.title = text.title;
byId('code').placeholder = text.scan;
byId('scan').onsubmit = event => {
  event.preventDefault();
  const code = byId('code').value.trim();
  byId('code').value = '';
  if (code) scan(code);
};
byId('customer').onclick = async () => {
  const picked = await nama.ui.pickRecord('Customer');
  if (!picked) return;
  customer = picked;
  if (basket.length) working(priceBasket);
  else showBasket();
};
byId('pay').onclick = pay;
showBasket();
