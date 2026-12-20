const TEXTS = {
  en: {title: 'Phone order', customer: 'Customer', mobile: 'Mobile number', find: 'Find', name: 'Name of the new customer', isNew: 'New customer: write the name',
    items: 'Items', add: 'Add an item', item: 'Item', quantity: 'Quantity', price: 'Price', net: 'Net value', total: 'Total', place: 'Place the order',
    needed: 'Enter the customer and at least one item', placed: (code, net) => `Order ${code} was placed, net value ${net}`, waiting: code => `Order ${code} waits for approval`},
  ar: {title: 'طلب هاتفي', customer: 'العميل', mobile: 'رقم الجوال', find: 'بحث', name: 'اسم العميل الجديد', isNew: 'عميل جديد: اكتب الاسم',
    items: 'الأصناف', add: 'إضافة صنف', item: 'الصنف', quantity: 'الكمية', price: 'السعر', net: 'الصافي', total: 'الإجمالي', place: 'تنفيذ الطلب',
    needed: 'أدخل العميل وصنفًا واحدًا على الأقل', placed: (code, net) => `تم تنفيذ الطلب ${code} بصافي ${net}`, waiting: code => `الطلب ${code} في انتظار الموافقة`}
};
const text = TEXTS[nama.baseLang];
const byId = id => document.getElementById(id);
const localName = record => (nama.baseLang === 'ar' ? record.name1 : record.name2) || record.name1 || record.name2 || record.code;
const money = value => Number(value || 0).toLocaleString('en', {minimumFractionDigits: 2, maximumFractionDigits: 2});

let customer = null;            // {code, name1, name2}, or null for a new one
let searched = false;
let lines = [];                 // {item, name, quantity, price}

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

const findCustomer = () => working(async () => {
  const mobile = byId('mobile').value.trim();
  if (!mobile) return;
  [customer = null] = await nama.app.call('customer-by-mobile', {mobile});
  searched = true;
  byId('name').hidden = customer !== null;
  byId('customer').textContent = customer ? `${customer.code} - ${localName(customer)}` : text.isNew;
  await priceLines();
});

/** What the caller is told. The endpoint prices the order again when it is placed. */
async function priceLines() {
  if (lines.length) {
    const prices = await nama.lookups.itemPrices(lines.map(line => ({item: line.item, quantity: line.quantity})), customer ? {customer: customer.code} : {});
    prices.forEach((price, n) => {
      lines[n].price = price;
    });
  }
  showLines();
}

const addItem = async () => {
  const item = await nama.ui.pickRecord('InvItem');
  if (!item) return;
  lines.push({item: item.code, name: localName(item), quantity: 1});
  working(priceLines);
};

function showLines() {
  const table = byId('lines');
  table.replaceChildren();
  const head = table.createTHead().insertRow();
  for (const header of [text.item, text.quantity, text.price, text.net, ''])
    head.append(Object.assign(document.createElement('th'), {textContent: header}));
  const body = table.createTBody();
  for (const line of lines) {
    const row = body.insertRow();
    row.insertCell().textContent = `${line.item} - ${line.name}`;
    const quantity = Object.assign(document.createElement('input'), {type: 'number', min: 1, value: line.quantity});
    quantity.onchange = () => {
      line.quantity = Math.max(Number(quantity.value), 1);
      working(priceLines);
    };
    row.insertCell().append(quantity);
    row.insertCell().textContent = line.price?.error ? line.price.error.message : money(line.price?.unitPrice);
    row.insertCell().textContent = money(line.price?.netValue);
    row.insertCell().append(Object.assign(document.createElement('button'), {textContent: '×', onclick: () => {
      lines = lines.filter(other => other !== line);
      showLines();
    }}));
  }
  const total = table.createTFoot().insertRow();
  total.insertCell().textContent = text.total;
  total.insertCell();
  total.insertCell();
  total.insertCell().textContent = money(lines.reduce((sum, line) => sum + (line.price?.netValue || 0), 0));
  total.insertCell();
}

const place = () => working(async () => {
  const name = byId('name').value.trim();
  if (!searched || !lines.length || (!customer && !name)) return nama.ui.toast(text.needed, 'warning');
  const order = {customer: customer?.code, name, mobile: byId('mobile').value.trim(), lines: lines.map(({item, quantity}) => ({item, quantity}))};
  let placed;
  try {
    placed = await nama.app.call('place', order);
  } catch (e) {
    // 409: a validation asks a question. Send the same order again when the user agrees
    if (e.status !== 409) throw e;
    if (!await nama.ui.confirm(e.message, {yesNo: true})) return;
    placed = await nama.app.call('place', {...order, confirmed: true});
  }
  nama.ui.toast(placed.waitingForApproval ? text.waiting(placed.code) : text.placed(placed.code, money(placed.netValue)));
  customer = null;
  searched = false;
  lines = [];
  byId('mobile').value = byId('name').value = byId('customer').textContent = '';
  byId('name').hidden = true;
  showLines();
});

document.documentElement.lang = nama.lang;
document.documentElement.dir = nama.dir;
byId('title').textContent = document.title = text.title;
byId('customerTitle').textContent = text.customer;
byId('itemsTitle').textContent = text.items;
byId('mobile').placeholder = text.mobile;
byId('name').placeholder = text.name;
byId('findCustomer').textContent = text.find;
byId('addItem').textContent = text.add;
byId('place').textContent = text.place;
byId('findCustomer').onclick = findCustomer;
byId('mobile').onchange = findCustomer;
byId('addItem').onclick = addItem;
byId('place').onclick = place;
showLines();
