---
title: "Custom Front-Ends: HTML Widgets and Web Apps"
description: "How to build a custom page on top of Nama ERP, as an HTML dashboard widget or as a Web App: the rules, the window.nama SDK, SQL and Groovy server endpoints, deploying with the MCP tools or REST, and the security an administrator sets."
entities: [WebApp]
menu: Administration → DashBoards → Web App
---

# Custom Front-Ends: HTML Widgets and Web Apps

A custom front-end is a page you write yourself (HTML, CSS, JavaScript) that runs inside Nama ERP, in the session of the user who is looking at it. This page is the whole authoring contract: when to use an HTML dashboard widget and when a Web App, the rules both must follow, the `window.nama` SDK, a Web App's server endpoints, how to deploy, and what an administrator must set.

::: warning Release 202612202115 or later
Web Apps, their SQL and Groovy endpoints, and the `window.nama` calls on this page exist only on servers from release 202612202115 onwards. An older server has no Web Apps, and its HTML dashboard widgets have only the [buttons that act on records](/platform/bi/bi-reference-more-widget-types#Buttons-that-act-on-records). To check a server, call `<prefix>GetAppVersion`: its build stamp (yyyyMMddHHmm) must be 202612202115 or later.
:::

The typed signatures of everything under `window.nama` are in `nama.d.ts`, served by every Nama server at `apps/_sdk/nama.d.ts` (for example `https://your-server/erp/apps/_sdk/nama.d.ts`). Read it together with this page. Custom front-ends exist in the new UI only.

Complete apps to start from are in [Web App Examples](/integration/web-app-examples). The `nama` object of Groovy endpoints is described in [Nama Server API for Groovy](/integration/nama-server-api-for-groovy). A coding agent building an app should follow the [Web App Builder skill](https://docs.namasoft.com/skills/web-app-builder.md) (raw Markdown; in a local copy of the docs `docs/public/skills/web-app-builder.md`).

## Widget or Web App

| | HTML widget | Web App |
|---|---|---|
| What it is | One block of HTML on a dashboard: a **DashBoard Widget** of type HTML | A folder of files (pages, scripts, styles, images, server endpoints) stored in one **Web App** record |
| Where it opens | On every dashboard that holds the widget | On a page of its own inside Nama, at `#/apps/<code>` |
| Its data | The widget's own query, plus `nama.records` and `nama.lookups` | `nama.records`, `nama.lookups` and its own server endpoints (`nama.app.call`) |
| `window.nama` | Already there | Loaded by one script tag |
| Choose it when | The content is one block among other widgets, drawn from one query, with little script, and the HTML is under about 100,000 characters ([Large pages](/platform/bi/bi-reference-more-widget-types#Large-pages)) | You need several views, your own libraries and assets, your own SQL or server logic, or the whole screen; or the page is large |

**Opening a Web App.** A user reaches it from:

- a menu entry whose **Type** is **Web App** and whose reference is the app (see [What an entry can open](/platform/menus/menu-structure#What-an-entry-can-open)); a user who may not open the app does not get the entry. To open one page of the app, or to pass it parameters, write the path inside the app in the entry's **Link**: `board.html?station=B1` opens `#/apps/<code>/board.html?station=B1`. An empty **Link** opens the entry file, and a **Link** that is only parameters (`?view=all`) opens the entry file with them. A button of a **Card Menu** widget takes the same **Type**, reference and **Link**;
- a link to `#/apps/<code>`. Anything after the code travels to the page: `#/apps/SALES/daily?branch=B1` loads `apps/SALES/daily?branch=B1` (see [Unknown paths](#Unknown-paths-and-single-page-apps) before using inner paths). Add `?fs=1` to open the link in full screen;
- a dashboard: a widget of type [Web App](#A-Web-App-page-on-a-dashboard) shows a page of the app. That is also how an app becomes a tab of a tabbed dashboard or a user's home page;
- Nama Mobile: a menu line, a home shortcut card or the home page itself, set in the ERP ([Customizing the home screen and the menu](/modules/mobile/mobile-application-guide#Customizing-the-home-screen-and-the-menu)).

No entry type lists the Web Apps a user may open: each menu definition that should offer the app needs its own entry.

The app's name is the browser tab title. An app that does not exist, was never saved, or is closed to the user shows *This app is not available* («هذا التطبيق غير متاح»).

**Full screen.** With **Full Screen** ticked on the Web App, Nama's header and side menu are hidden while the app is open. A small button in the bottom corner (*Exit full screen*) brings them back, and so does `nama.app.exitFullScreen()`.

**A dashboard that looks like a page.** Tick **Hide Dashboard Toolbar** on a dashboard to hide the bar above its widgets (filters and buttons). A tabbed dashboard keeps its tabs. Clicking a chart still filters the other widgets; with the bar hidden there are no filter chips, so the filter is cleared by clicking the same chart element again. While the bar is hidden an administrator sees a small floating button that opens the dashboard record; in edit mode the bar is shown again.

## The rules

Each rule comes with its reason. Follow them all, in widgets and in Web Apps.

| Rule | Why |
|---|---|
| **Never put a Nama API key, user name or password, or an `Authorization` header, in a page.** The user is already logged in; every `nama` call runs in that session | Whatever is in the page is readable by everyone who can open it. A key copied out of a widget works from anywhere, as the user it belongs to, long after the widget is deleted |
| **Never write an absolute URL to the Nama server** (`https://host/erp/...` or `/erp/...`). Use `nama.records`, `nama.app.call` and `nama.files.url` | The address differs between customers, between the internal and the external link of one customer, and between `/erp/` and other context paths. A hard-coded address works on one of them |
| **Send and read JSON.** Never build a request by joining text | Text joined into a URL or a query breaks on the first name with a quote in it, and is how injection happens |
| **Never call Nama's internal addresses** (`bi-dashboard`, `fieldsServlet`, the GUI's own requests) | They belong to the screens and change without notice. Only `nama`, the [REST API](/integration/nama-erp-api) and your app's endpoints are a contract |
| **Never use an integrator address (`integrator?integrator=...`) as a page's data source** | Integrators are made for other systems and are usually called with a user name and a password, or a key, in the address. `nama.records` reads and saves the same records as the viewer, with no credentials |
| **Never use one widget as the data source of another** | It goes through an internal address and a widget id, and both differ on the next database |
| **Never read `window.top`, `window.parent` or Nama's own HTML** (the one exception: `window.parent.nama`, see [below](#Getting-windownama)) | Nama's markup, routes and class names are not a contract. Navigation and dialogs are in `nama.openRecord` and `nama.ui` |
| **Never compute a price or a stock quantity with your own SQL.** Use `nama.lookups.itemPrice` and the `ItemDimensionsQty` system table | Prices come from price lists, customer prices, offers, discounts and taxes, decided by code. A query that copies today's rules shows a different price from the invoice tomorrow |
| **Pin the version of every library you load from a CDN, and add its `integrity` hash** | The page runs with the user's rights. A script that changes at the CDN acts as that user |
| **Never pass a record from `nama.records` to `nama.editor` or the other way round** | They are [two different formats](#The-two-record-formats) |

A pinned library looks like this (the hash is the one the CDN publishes for that exact file):

```html
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"
        integrity="sha384-..." crossorigin="anonymous"></script>
```

Two things these rules do not forbid:

- **A browser key of another service** (a maps key that its vendor restricts by the page's address) is page configuration, not a Nama credential. Keep it in one file of the app, and restrict it at the vendor to your Nama addresses.
- **A vendor script that cannot carry a hash** (a maps API whose address answers differently on every request) is loaded without `integrity`. Pin what the vendor lets you pin (its version or channel parameter), and name its hosts in the app's [CSP](#Caching-and-CSP).

## Getting window.nama

**In an HTML widget** `nama` is already there; write no script tag. In a widget shown in its own frame (**HTMLOpenInIFrame** = `true`), event handlers use `nama` as usual, but code that runs while the frame is still loading must use `window.parent.nama`.

**In a Web App page** load the SDK first, before any script of your own:

```html
<script src="../_sdk/nama.js"></script>
```

The path is relative to the page: `../_sdk/nama.js` from a page in the app's root folder, `../../_sdk/nama.js` from a page one folder deeper. `window.nama` is ready as soon as that tag has run.

**A Web App page opened directly in the browser** (its own address `.../apps/<code>/`, not through Nama) still works while the user is logged in to Nama in that browser, with less. `nama.hosted` is `false` there:

| Directly opened | What happens |
|---|---|
| `nama.records`, `nama.lookups.itemPrice` and `itemPrices`, `nama.app.call`, `nama.app.request`, `nama.files.url`, `nama.files.upload`, `nama.gallery` | Work |
| `nama.currentUser()`, `nama.loginDimensions()`, `nama.ui.toast`, `nama.ui.busy`, `nama.embedApp`, `nama.approvals.isCandidate` | Throw a `NamaError` at once: test `nama.hosted` before calling them |
| `nama.editor`, `nama.lookups.optionLabels`, `nama.ui.confirm`, `pickRecord` and `pickDate`, `nama.print`, `nama.openRecord`, `nama.openMobileScreen`, `nama.refreshWidget`, `nama.dashboards.show` and `showWidget`, the other `nama.approvals` calls | Reject with a `NamaError` |
| `nama.app.exitFullScreen()` | Does nothing |
| `nama.lang`, `nama.dir` | From the page's `<html lang dir>`, else the browser's language |
| `nama.theme` | `{dark, primaryColor: '', vars: {}}`: `dark` is the browser's colour scheme, and there are no colours |
| `nama.onThemeChange` | Follows the browser's colour scheme |

**A page opened with `window.open`** from a page that runs inside Nama finds Nama through its opener and gets the full `nama` (`hosted` is `true`). Nama's dialogs and toasts then show in the Nama tab, not in the new window. A link with `target="_blank"` has no opener: its page counts as opened directly.

## What every nama call shares

- **Promises.** Every call that talks to the server returns a promise.
- **One error type.** Every failure is a `NamaError`: `message` (in the user's language, ready to show), `errors` (a list of `{message, fieldId?, lineIndex?, recordIndex?, record?}`), `status` (the HTTP status when the server answered) and, for a save or delete of several records, `partial` (what was already done). Recognise it with `e.name === 'NamaError'`, not `instanceof`.
- **Plain values.** Everything returned is plain JSON that belongs to you. `nama` itself is frozen.
- **The user's own rights.** A call can do what the user could do by hand: entity security, field security, dimensions and validations all apply. The one exception is a Web App's own [SQL endpoints](#SQL-endpoints), which read tables directly.
- **Several calls at once.** Calls of `nama.records`, `nama.lookups`, `nama.files` and `nama.app` made together run together: Nama neither queues nor limits them, each is its own request with its own time limit, and they finish in any order (`await Promise.all([...])`). The browser sends six at a time to one server over HTTP/1.1 and holds the rest until one answers, and every running SQL endpoint holds a database connection, so start a handful at a time, not hundreds. `nama.editor` is the exception: its calls [run one after another](#Rules-and-limits).

```js
try {
  await nama.records.save('Customer', {code: 'C-0001', name2: 'Acme Trading'});
} catch (e) {
  if (e.name !== 'NamaError') throw e;
  nama.ui.toast(e.message, 'error');
}
```

## Context: language, theme, user

| Member | Value |
|---|---|
| `nama.version` | `8`. Check `nama.version >= 8` before the `format` of `nama.print`, `>= 7` before using `nama.dashboards.show`, `>= 6` before `nama.dashboards.showWidget`, `>= 5` before `nama.openMobileScreen`, `>= 4` before `nama.dashboard`, `>= 3` before `nama.gallery` |
| `nama.hosted` | `true` inside Nama, `false` in a page opened directly |
| `nama.lang` | The user's interface language: `ar`, `en`, or an extra language such as `fr` |
| `nama.baseLang` | `ar` or `en`: which data name to show. `ar` → `name1`, `en` → `name2` |
| `nama.dir` | `rtl` or `ltr` |
| `nama.theme` | `{dark, primaryColor, vars}`: `dark` is `true` in dark mode, `vars` holds the colour variables below. Read it again when you need it: the user can switch to dark mode at any time |
| `nama.onThemeChange(listener)` | Calls `listener(theme)` with the new `nama.theme` after each change of the theme. Returns a function that ends it |
| `nama.currentUser()` | `{userId, userCode, loginId, name1, name2, employeeId, employeeCode, language}` |
| `nama.loginDimensions()` | `{legalEntity, sector, branch, department, analysisSet}`: each is the reference `{entityType, id, code, name1, name2}` the user chose at login or later in the dimensions dialog, or `null`. Every `nama` call sends these to the server, so endpoints, `nama.records` and `nama.lookups` work with the same ones |

```js
document.documentElement.lang = nama.lang;
document.documentElement.dir = nama.dir;
const nameOf = ref => (nama.baseLang === 'ar' ? ref.name1 : ref.name2) || ref.code;
const branch = nama.loginDimensions().branch;          // null when the user chose no branch
title.textContent = branch ? nameOf(branch) : nameOf(nama.currentUser());
```

**Colours.** Nama gives a page its design colours as CSS variables: `--dsh-bg`, `--dsh-card`, `--dsh-border`, `--dsh-text`, `--dsh-title`, `--dsh-muted`, `--dsh-accent`, `--dsh-negative`, `--dsh-positive` and `--dsh-chart-1` to `--dsh-chart-8`. In a widget they are the colours of the dashboard's design, or of the user's theme when the dashboard has no design. In a Web App page inside Nama they are set on `<html>` once the page has loaded and follow the user's theme. Plain CSS is enough in both. Always give a fallback, because the variables are missing while the page loads and when it is opened directly:

```css
body  { background: var(--dsh-bg, #f5f6f8); color: var(--dsh-text, #1f2933); }
.card { background: var(--dsh-card, #fff); border: 1px solid var(--dsh-border, #d9dee5); }
```

A Web App page has a white background until it sets its own.

**Dark mode in your own colours.** The variables change by themselves. For anything else that depends on dark mode (a class, a chart's palette), read `nama.theme.dark` and follow its changes:

```js
const applyTheme = theme => document.documentElement.classList.toggle('dark', theme.dark);
applyTheme(nama.theme);
nama.onThemeChange(applyTheme);     // called after the CSS variables have changed
```

`onThemeChange` is for a Web App page opened from the menu or a link, or shown by a widget of type Web App. A dashboard draws its widgets again when the theme changes: a widget's script runs again and a page embedded in an [HTML widget](#A-page-inside-an-HTML-widget) loads again, so there reading `nama.theme` once is enough. A page in a widget of type Web App stays loaded, so it follows the theme with `onThemeChange`.

## nama.records

Records through the [REST API](/integration/nama-erp-api), in the user's session, in the **compact format**: a reference is a bare code, a date is `dd-MM-yyyy`, field groups are nested objects. Field ids are the ones the API browser and the MCP tool `<prefix>DescribeFields` list.

```js
// One record by code or id. null when it does not exist.
const customer = await nama.records.find('Customer', 'C-0001', {fields: ['code', 'name1', 'name2', 'contactInfo.email']});

// One page of a list. total counts every matching record, over all pages. An empty result is {records: [], total: 0}.
const {records, total} = await nama.records.list('SalesInvoice', {
  criteria: 'customer.code,Equal,C-0001,AND;valueDate,GreaterThanOrEqual,01-12-2026,AND;',
  orderBy: 'valueDate:desc',
  page: 1, pageSize: 50,                               // default 25, at most 1000
  fields: ['code', 'valueDate', 'money.netValue']      // ask only for what you show
});
for (const inv of records) console.log(inv.code, inv.valueDate, inv.money.netValue);

// Create or update: a record whose code or id exists is updated, otherwise created.
const {saved} = await nama.records.save('Customer', {code: 'C-0001', name2: 'Acme Trading', contactInfo: {email: 'info@acme.example'}});
console.log(saved[0].id, saved[0].code);

// Delete by code or id (one, or an array).
await nama.records.remove('Customer', 'C-0001');
```

**Criteria.** One text: conditions written `fieldId,Operator,value,AND;` one after the other. The last part is `AND` or `OR`.

| | |
|---|---|
| Operators | `Equal`, `NotEqual`, `GreaterThan`, `GreaterThanOrEqual`, `LessThan`, `LessThanOrEqual`, `StartsWith`, `NotStartsWith`, `EndsWith`, `NotEndWith`, `Contains`, `NotContain`, `In`, `NotIn`, `OpenBracket`, `CloseBracket` |
| Reference | Through its code or id: `customer.code,Equal,C-0001,AND;` or `customer.id,Equal,<id>,AND;` |
| Date | `dd-MM-yyyy`: `valueDate,GreaterThanOrEqual,01-12-2026,AND;` |
| Several values | `In` and `NotIn`, values separated by `@A=@X`: `branch.code,In,B1@A=@XB2,AND;` |

**Order.** `'code'`, `'valueDate:desc,code'` or `['valueDate:desc', 'code']`.

**Saving.**

- Send only the fields you mean to set.
- The lines of a grid (`details`, `items`, ...) follow their own rules: see **Lines of a saved record** below. On a new record, send the lines as they are.
- How each kind of value is written (date, time, tick, a reference that can point to several entity types, attachment) is in [The two record formats](#The-two-record-formats).
- Options: `draft`, `addRecord`, `updateRecord`, `addToCurrentLines`, `trimExtraSpaces`, `useUserDimension`, `ignoreUnfoundReferences`, `continueOnErrors`, `fields` (extra fields to return for each saved record). Their meaning is in [Import Options](/integration/nama-erp-api#Import-Options).
- A refused save rejects with a `NamaError`: `error.errors` carry the server's messages, and `error.status` is 400 when nothing was saved.
- Several records in one call are **not** one transaction. The call stops at the first failure and rejects; `error.partial.saved` lists what was already saved, `error.errors[i].recordIndex` tells which record failed, and `error.status` is 200 when at least one record was saved. With `continueOnErrors: true` (default `false` here, unlike the REST API) the remaining records are still tried, and the call rejects all the same.
- When the user may not change some of the sent fields, the record is saved without them and the result carries `fieldsLeftUnchanged`.
- `save` runs the server's validations and the calculations the server makes at every save: for a sales invoice sent with the item, quantity and unit price of each line, the line totals, the document totals (`money`) and the fees of the payment lines. It does **not** run the screen's field logic: no price from a price list, no free or related items of an offer, no defaults template, no default that depends on another field. When the document must equal the one the screen makes, use [`nama.editor`](#namaeditor). For a sales invoice whose lines the page has priced, see [Saving a sales invoice from these prices](#Saving-a-sales-invoice-from-these-prices).

**Lines of a saved record.** A grid you do not send keeps its lines. For a grid you send, every sent line is matched with a stored line, and the stored lines no sent line was matched with are deleted:

| Sent line | What happens |
|---|---|
| Has the `id` of a stored line | That line is changed: the fields sent are set, the others stay |
| Has an `id` the record does not have | A new line |
| Has no `id` | It is written over the stored line at the same position (first sent over first stored, ...), and every field it does not send keeps that line's value: its discount, its note, its link to another line. Past the last stored line it is a new line |

- **Never send lines without `id` over a record that has lines.** The save answers 200 and the document can be wrong. Example: a sales invoice stores an assembly item (a restaurant's recipe) followed by the lines of its components; a line sent without `id` that lands on a component line stays a component and is lost, with its price and its total.
- **To replace all the lines**, give each sent line a new id: `id: crypto.randomUUID()` (the browser has it on HTTPS and on `localhost`). Or save `details: []` first and the lines in a second save.
- **To change or delete one line**, read the ids (`fields: ['items.id', 'items.code']`), then send `{id}` alone for every line that stays, `{id, <the changed fields>}` for the line to change, and leave out the line to delete.
- With `{addToCurrentLines: true}` every sent line is added after the stored ones, and ids are not matched.

**Drafts.** `save(type, record, {draft: true})` saves a draft: required fields and validations are not checked. A draft's `documentFileStatus` is `Draft` and its code ends with `@draft` (`SINV0000004@draft`).

- List them with `criteria: 'documentFileStatus,Equal,Draft,AND;'`; `find` and `remove` take the draft's code or id.
- A save of the draft's code or id with `{draft: true}` keeps it a draft.
- A save of the draft's code or id **without** `draft` posts it: the validations run (a draft that is not complete rejects with status 400 and stays a draft), the record keeps its `id` and gets its real code (`SINV0001281`). The `@draft` code no longer finds it.
- A draft's number is used again after it is posted: keep the `id`, not the code, as the identity of a held document.

### System tables and stock

`nama.records.listSystemTable(table, options)` reads one of Nama's own tables, read-only. The options are those of `list` plus `groupBy`: rows are grouped by those fields, and numeric fields that are not grouped are summed.

Tables: `ItemDimensionsQty`, `SalesPriceSysLine`, `InvItemCode`, `DebtLine`, `DimensionsBalance`, `ItemLot`, `ItemSerial`, `RewardPointTransactionSysEntry`, `SysVacationsBalance`. Their fields, and which rows a user gets, are in [System Tables API](/integration/nama-erp-api#System-Tables-API). The user needs a line for the table in **System Tables Access** on their security profile, also when the profile gives full authority (only the administrator needs none); otherwise the call rejects with status 403.

Stock is `ItemDimensionsQty`. `data.net` is the quantity on hand and `data.netWithReservation` the quantity left after reservations, both in the item's base unit:

```js
const stock = await nama.records.listSystemTable('ItemDimensionsQty', {
  criteria: 'dimensions.item.code,Equal,ITM-001,AND;',
  groupBy: ['dimensions.item', 'dimensions.specificDimensions.warehouse'],
  fields: ['data.net', 'data.netWithReservation']
});
for (const row of stock.records) {
  const warehouse = row.dimensions.specificDimensions.warehouse;       // {id, code, name1, name2}
  console.log(warehouse.code, row.data.net, row.data.netWithReservation);
}
```

Without `groupBy` the same call returns one row for each revision, size, colour, lot and serial the item holds in the warehouse.

## nama.lookups.itemPrice

The sales price of an item exactly as a sales line would get it: price lists, customer prices, offers, discounts and taxes. Only `item` is required. Every reference is a code; an id, or a reference object with an `id` or a `code` (an entry of `nama.loginDimensions()`, a field of a record), is accepted too.

```js
const price = await nama.lookups.itemPrice({
  item: 'ITM-001',
  quantity: 3,                 // default 1
  uom: 'BOX',                  // default: the item's default sales unit, else its base unit
  customer: 'C-0001',
  date: '17-12-2026',          // default: today
  term: 'SI-CASH'              // a sales document term: its pricing options, tax plan and taxable setting apply
});
console.log(price.unitPrice, price.totalDiscount, price.priceAfterDiscount, price.netValue);
```

| Request field | Meaning |
|---|---|
| `item`, `uom`, `quantity`, `date`, `customer`, `term` | As above |
| `salesMan` | Used only when Nama is configured to price by the sales man; otherwise the user's own employee is used |
| `book` | A sales document book: gives its dimensions. It does not choose a term: send `term` too when the document has one |
| `currency` | The document's currency. Used for rounding only: it never chooses a price list and a price is never converted (see `currencyMismatch`) |
| `taxable` | The document's taxable tick. With a `term`, the line is taxed when the term's taxable option or this tick is on. Without a `term`, taxes are included unless you send `taxable: false` |
| `dimensions` | `{legalEntity, sector, branch, department, analysisSet}`. Each one that is missing comes from the book, else from the user's login dimensions |
| `itemDimensions` | `{size, color, revision, box, lotId, warehouse, locator}`. `warehouse` and `locator` are accepted and change no price |

| Reply field | Meaning |
|---|---|
| `item`, `uom` | References `{entityType, id, code, name1, name2}` |
| `quantity`, `date` | What was asked for |
| `pricingQuantity` | The quantity the line is priced on. It differs from `quantity` only when the item has a minimum sales quantity |
| `unitPrice`, `defaultPrice`, `minPrice`, `maxPrice` | Per unit, in the requested unit of measure. `unitPrice` is `0` when Nama finds no price |
| `priceList`, `currency` | The price list the price came from and its currency. **Both keys are missing from the reply** when no price list gave the price: read them as `price.priceList?.code`. `minPrice` and `maxPrice` are each missing when the pricing has no value for them, with or without a price list |
| `currencyMismatch` | `true` when the request named a currency and the price list has another one. `unitPrice` is then in the price list's currency (`currency`), not converted |
| `discounts` | Only the discounts that apply: `{slot (1 to 8), percent, value, maxPercent, minPercent, offerLineId}`. `percent` is always a percentage; `value` is for the whole quantity |
| `taxable` | Whether the line was taxed, after the `term` and the `taxable` you sent |
| `taxes` | Only the taxes that apply: `{slot (1 to 4), percent, value}`. `value` is for the whole quantity |
| `total`, `totalDiscount`, `priceAfterDiscount`, `netValue` | Totals for `pricingQuantity`: before discounts (`unitPrice` x `pricingQuantity`), the discounts, after discounts and before taxes, after taxes |
| `unitPriceAfterDiscount` | `priceAfterDiscount` / `pricingQuantity` |

- Free or related items an offer adds to the document are not in the reply.
- For several items use [`nama.lookups.itemPrices`](#Many-items-in-one-call), not one call for each item.
- The reply is what a new sales line gets for the same inputs. A document applies more after its lines (the document discount, for example): for the totals of a whole document use [`nama.editor`](#namaeditor).
- An unknown code rejects with status 404 and a message naming the request field. An invalid `quantity` or `date`, a missing `item`, or a `term` or `book` that is not of a sales document rejects with status 400.

### Many items in one call

`nama.lookups.itemPrices(requests, shared?)` prices a list: the cards of a catalogue, the lines of a basket.

```js
const prices = await nama.lookups.itemPrices(
  items.map(i => ({item: i.code})),                      // each entry is a request as itemPrice takes it
  {customer: 'C-0001', term: 'SI-CASH', book: 'SINV'});  // the fields every entry shares
prices.forEach((p, n) => p.error ? showNoPrice(items[n], p.error.message) : showPrice(items[n], p.unitPrice));
```

- The answers come as one list in the order of `requests`. Each is what `itemPrice` answers for that entry: every item is priced on its own, as a line alone in its document.
- `shared` holds the request fields the entries have in common. A field an entry carries itself replaces the shared one whole (`dimensions` are not merged).
- An entry that cannot be priced is answered in its place with `{error: {message, status}}`, the message and status `itemPrice` would have rejected with, and the other entries keep their prices. The call itself rejects only when no entry could be priced: the session ended, `requests` is not a list, or it has more than 500 entries.
- At most 500 entries in one call (status 400 above that): send a longer list in parts.
- An item takes about 0.1 s, against 0.3 s for one `itemPrice` call, because the customer, the term, the book and the dimensions are read once for the list. A list of 16 entries or more is sent as up to four requests at once and comes back as one list: 24 items in 1 s and 370 items in 9 s on an idle server, where 370 `itemPrice` calls, eight at a time, took 15 s.
- For a catalogue, price the cards the user can see, not the whole item list, and keep the answers for each customer.

### Saving a sales invoice from these prices

A page that holds the lookup's answer for each line can save the invoice with one `nama.records.save`, without the editor:

```js
const head = {book: 'SINV', term: 'CSI', customer: 'C-0001', legalEntity: '001', branch: '02', sector: '02', warehouse: '00'};
const prices = await nama.lookups.itemPrices(cart.map(l => ({item: l.item, quantity: l.qty})),
                                             {customer: head.customer, term: head.term, book: head.book});
const details = cart.map((l, n) => {
  const p = prices[n];                                   // test p.error first
  const price = {unitPrice: p.unitPrice};
  for (const d of p.discounts) price['discount' + d.slot] = {percentage: d.percent};
  return {item: {item: l.item}, quantity: {quantity: {primeQty: {value: p.pricingQuantity, uom: p.uom.code}}}, price};
});
const {saved} = await nama.records.save('SalesInvoice', {...head, details}, {fields: ['money.netValue']});
```

| From the lookup's answer | To the line |
|---|---|
| `unitPrice` | `details.price.unitPrice` |
| Each entry of `discounts`: `slot`, `percent` | `details.price.discount<slot>.percentage`. The save calculates the value |
| `pricingQuantity`, `uom.code` | `details.quantity.quantity.primeQty.value` and `.uom` |
| `taxes` | Nothing. The save calculates the line's taxes itself; a tax percentage sent with the line gives a wrong line |
| `total`, `totalDiscount`, `priceAfterDiscount`, `netValue` | Nothing. The save calculates the totals of the line and of the document |

Saved this way, the prices, discounts, taxes and net value of every line and the totals of the document (`money`) equal those of the same invoice built with `nama.editor`, in these cases: an item priced from a price list, a customer's own price list, an offer that discounts the line, a taxed item.

What this save does **not** do, and the screen and the editor do:

- **Prices and offers.** A line sent without `unitPrice` is saved with the price 0 and no error, and an offer's discount is there only when the page sends its percentage.
- **Free and related items.** The lines an offer adds to the document are not added. For such an offer, for an offer that depends on the other lines, and for a document discount, use [`nama.editor`](#namaeditor).
- **The header.** Nothing comes from the book or from a defaults template: without `legalEntity` or `warehouse` the save is refused. The salesman is [the save's own](#Rules-and-limits), not the template's.
- **Copied values.** The customer's address (`shippingAddress`), the item's names on the line (`details.item.itemName1`, `itemName2`) and the line's link to its offer (`details.freeOfferLineId`) stay empty.

## nama.lookups.optionLabels

`nama.lookups.optionLabels(entityType, fieldId)` gives the labels of the options of a list field (an enum) in the user's language, as Nama's screens show them. Inside Nama only.

```js
const status = await nama.lookups.optionLabels('VacationDocument', 'documentFileStatus');
// {Draft: 'Draft', ApprovalPending: 'Approval Pending', ApprovalReturned: 'Approval Returned', ApprovalRejected: 'Approval Rejected', Stable: 'Stable', Cancelled: 'Cancelled'}
cell.textContent = status[row.documentFileStatus] ?? row.documentFileStatus;
```

- The keys are the option ids that records hold; in the Arabic interface the same call answers `{Draft: 'مسودة', ...}`.
- A column of a grid is named with its grid: `optionLabels('WebApp', 'accessControl.allowDisallow')`.
- A field that is not a list, and an id the entity does not have, reject with a `NamaError`.

## nama.editor

The edit screen's own logic without the screen: defaults, the book's template, prices, taxes, discounts and validations, exactly as a user typing into the screen gets them. Use it when a page creates or edits a document and must end up with the same record the screen would produce. It works inside Nama only.

It keeps no state. You hold the record as a plain object, change it, pass it in whole, and continue with the `record` of the answer:

| Call | Does |
|---|---|
| `nama.editor.load(entityType, idOrCode)` | The record as the edit screen loads it |
| `nama.editor.newRecord(entityType, defaults?)` | A new, unsaved record with the screen's defaults. `defaults` are header fields only, set one by one in the order written, each followed by its field logic. A default for a field the screen disables is not set and comes back in `errors`; the others are still set |
| `nama.editor.fieldChanged(entityType, record, fieldId, lineIndex?)` | Runs what the screen runs after the user changes that field. Set the new value in `record` first. A column of a detail grid is `details.<column path>` and needs `lineIndex` (from 0). A change the screen would not let the user make is refused: see `skipped` [below](#What-an-editor-call-answers) |
| `nama.editor.addLine(entityType, record, detailId, lineIndex?)` | Adds an empty line to the grid `detailId` (for example `details`) as the screen's insert-line does: at `lineIndex`, or after the last line when omitted |
| `nama.editor.removeLine(entityType, record, detailId, lineIndex)` | Deletes that line as the screen's delete-line does: totals are recalculated |
| `nama.editor.save(entityType, record, {draft}?)` | Saves through the screen's own save |

### Example: build a sales invoice and save it

```js
// lines: [{item: 'ITM-001', qty: 3}, ...]
async function createInvoice(customerCode, lines) {
  const editor = nama.editor;
  const check = result => {
    if (result.errors.length) throw new Error(result.errors[0].message);
    if (result.skipped) throw new Error('Nama does not allow this change now');   // e.g. a line cell while the invoice has no book
    return result.record;
  };

  // 1. A new invoice. The book and the term come from the user's defaults; when there are none, name them:
  //    newRecord('SalesInvoice', {book: {code: '...'}, term: {code: '...'}, customer: {code: customerCode}})
  let inv = check(await editor.newRecord('SalesInvoice', {customer: {code: customerCode}}));

  // 2. One line at a time: add the line, set the item, then the quantity, with fieldChanged after each.
  for (const line of lines) {
    inv = check(await editor.addLine('SalesInvoice', inv, 'details'));
    const i = inv.details.length - 1;

    inv.details[i].item = {item: {code: line.item}};
    inv = check(await editor.fieldChanged('SalesInvoice', inv, 'details.item.item', i));
    // the line now has its unit: inv.details[i].quantity.quantity.primeQty.uom

    inv.details[i].quantity.quantity.primeQty.value = line.qty;
    inv = check(await editor.fieldChanged('SalesInvoice', inv, 'details.quantity.quantity.primeQty.value', i));
    // the line now has its unit price, discounts, taxes and net value, and the invoice its totals
  }

  // 3. Save. A refused save rejects with a NamaError.
  return (await editor.save('SalesInvoice', inv)).record;    // now with its id and code
}

saveButton.onclick = async () => {
  nama.ui.busy(true);
  try {
    const inv = await createInvoice('C-0001', [{item: 'ITM-001', qty: 3}, {item: 'ITM-002', qty: 1}]);
    nama.ui.toast('Saved ' + inv.code);
    await nama.print({entityType: 'SalesInvoice', id: inv.id, code: inv.code});
  } catch (e) {
    nama.ui.toast(e.message, 'error');
  } finally {
    nama.ui.busy(false);
  }
};
```

### Where the values are in a record

A value sits at the path of its field id, the same id the screen and `fieldChanged` use. On a sales invoice:

| Value | Path | Shape |
|---|---|---|
| A reference (customer, book, item, unit) | `customer`, `details[i].item.item` | `{entityType, id, code, name1, name2, ...}`: `name1` is the Arabic name, `name2` the English one. Keep the other keys |
| Line item | `details[i].item.item` | Reference. `details[i].item.itemCode` is the code as typed |
| Line quantity and unit | `details[i].quantity.quantity.primeQty` | `{value, uom}`: `uom` is a reference, filled by the item |
| Line unit price | `details[i].price.unitPrice` | Number. Filled when the **quantity** is set, not when the item is set, as on the screen |
| Line total before discounts | `details[i].price.price` | Number: quantity x unit price |
| Line discounts and taxes | `details[i].price.discount1` to `discount8`, `details[i].price.tax1` to `tax4` | `{percentage, value, afterValue}` |
| Line net value | `details[i].price.netValue` | Number |
| Line warehouse | `details[i].specificDimensions.warehouse` | Reference |
| Document totals | `money.total`, `money.netValue`, `money.remaining`, `money.discount1Total` to `discount8Total`, `money.tax1Total` to `tax4Total` | Numbers |
| Document discount | `money.headerDiscount` | `{percentage, value, afterValue}` |
| Dates | `valueDate` | `'2026-12-18 00:00:00.000'` |
| A time | `deliveryTime` | `'1970-01-01 19:30:00.000'`. The key is absent until it has a value |
| Payments | `paymentLines[i].paymentMethod`, `paymentLines[i].paymentValue` | Reference to a payment method, number. Add the line with `addLine(type, record, 'paymentLines')`, set each of the two and call `fieldChanged` with `'paymentLines.paymentMethod'` and `'paymentLines.paymentValue'`: `money.remaining` then drops by the paid value |

To change one of them, set it at its path and call `fieldChanged` with the same path as the field id: `inv.details[0].price.discount1.percentage = 10`, then `fieldChanged('SalesInvoice', inv, 'details.price.discount1.percentage', 0)`. A number the logic has not filled yet can be missing instead of `0`.

### What an editor call answers

Every call resolves to `{record, messages, errors, fieldStates, flags}`.

| Part | Meaning |
|---|---|
| `record` | The record to continue with. It **replaces** the one you passed: other fields may have changed, and after a book's template the whole record is a different one |
| `messages` | `[{type: 'info' or 'warning', message}]`: what the screen would have shown as a toast. Nama does not show them: show the ones you want with `nama.ui.toast` |
| `errors` | `[{message, fieldId?, lineIndex?}]`: what the screen would have shown as an error; Nama does not show them either. The call still **resolves**: always check `errors.length`. A reference set as `{code}` that is not found comes back unchanged with an entry here, and the field logic does not run |
| `fieldStates` | What the screen would disable or hide: `{header: {fieldId: {readOnly?, hidden?}}, details: {details: [{'details.item.item': {readOnly?, hidden?}}, ...]}}`, one entry per line, in line order. Only fields with a state are listed: a field that is missing is editable and visible. They are the states of the record you passed, so read them from the latest answer. Draw your inputs from them: disable what is `readOnly`, leave out what is `hidden` |
| `flags` | What the screen would have done by itself and the editor did not. `navigationSuppressed`: an action wanted to go to another screen and was not followed. The other flags are described in `nama.d.ts`. An empty object when there is nothing |
| `skipped` | Only on `fieldChanged`, `addLine` and `removeLine`: `'readOnly'` means the screen would not let the user make this change, so nothing ran and no request was sent. `errors` and `messages` are empty. The reasons: the record cannot be edited (revised, cancelled, under approval, no edit permission); for `fieldChanged`, the screen disables that field or does not show it for this record and user (a system field, a field locked by an approval or by a rule, a field the user may not edit, a line cell while the document has no book); for the two line calls, the grid does not allow adding or deleting lines. `record` is the record **as you passed it**, still holding the value you wrote: put the previous value back yourself. Always check `skipped` |

What **rejects** with a `NamaError`: `load` of a record that does not exist or that the user may not open, `fieldChanged` with a field id the entity does not have or a column without a valid `lineIndex`, `addLine` and `removeLine` with a `detailId` that is not a grid of the screen or a `lineIndex` out of range, and a `save` that the server refuses or the user declines (`error.errors` carry `fieldId` and `lineIndex` where the server names them).

### Rules and limits

- **Get a record only from `load` or `newRecord`.** Never write one from scratch and never pass a compact record. Pass the whole object back, with the keys you do not understand (ids, `prevalidationResult` and other bookkeeping keys).
- **References are objects.** When you set one, `{code: 'C-0001'}`, `{id: '...'}` or what `nama.ui.pickRecord` returned is enough, but only in the field you then name in `fieldChanged` (or in `newRecord` defaults): that call completes it. A field that can point to several entity types needs `entityType` too. The code is looked up the way the screen's own search does, so a record the field would not offer is refused.
- **Lines.** Add a line with `addLine` and delete one with `removeLine`: they run what the grid runs (the states of the new line's cells, the totals after a delete, logic bound to inserting or deleting a row). A line pushed into the array by hand has no cell states, so `fieldStates` lists nothing for it and no change on it is refused. A line removed from the array by hand leaves the totals as they were until the next `fieldChanged`. Every line has an `id`: keep it. The grid's copy-line and move-line actions do not exist here.
- **Book and term before lines.** On a document, the screen keeps the lines' cells disabled until the book is set. `newRecord` fills the book and the term from the user's defaults; when `record.book` comes back empty, pass them in `defaults`.
- **Defaults are the screen's, not the REST save's.** `newRecord` gives what the screen's **New** button gives this user: the entity's own initial values, then the book's template, or else the [Default Values Template](/platform/everyday-tools/default-values-templates) that applies to the user, then the field logic. `nama.records.save` and the REST API apply no template: a missing field gets the entity's own initial value only. So the two can differ for the same user. The salesman of a sales invoice is the example: a save fills the user's own employee (when Global Config has [use Current User As Sales Man](/platform/global-config/global-config-sales#Salesman) ticked and that employee is a salesman), or else the customer's salesman; the screen and the editor then replace it with the salesman of the template, when the template has one. Read what `newRecord` answered, and pass in `defaults` every value the document must have.
- **Finding a grid and its columns.** The ids are the field ids of the compact format: the [API browser](/integration/nama-erp-api#API-Browser-Overview) and the MCP tool `<prefix>DescribeFields` list each grid with its columns (`paymentLines`, `paymentLines.paymentMethod`). In a new record every grid of the entity is there as an empty array, and a line from `addLine` holds only its `id`: its columns appear once they have a value, so read their paths from those lists or from a saved record (`editor.load`).
- **Value forms.** Each kind of value has one form, listed in [The two record formats](#The-two-record-formats). A date, a time, a number, a tick, a reference or an attachment in another form (`deliveryTime: '19:00'`) rejects the call with a `NamaError` whose message and `errors[i].fieldId` name the field; nothing is sent to the server.
- **`fieldChanged` is optional per field.** Call it after setting a field whose screen behaviour you want (typically book, term, customer, item, quantity, price), in the order a user would fill them.
- **`fieldChanged` refuses what the screen refuses, no more.** A field that is not on the screen's layout, or has no state, runs. So do a few line cells that `fieldStates` marks (a `hidden` cell, for example), because the screen's grid lets them through. Decide from `skipped`, not from `fieldStates`. A state the logic sets in its own answer applies from the next call.
- **One call at a time.** Editor calls never overlap: a call made while another is running waits for it, and they run in the order they were made, whatever their entity types. Each call needs the record the one before answered, so await each call before the next. Questions and confirmations the logic asks open as Nama's own dialogs over your page, and the call waits for the answer; a call made while such a dialog is open is rejected. Do not call `nama.ui.toast` while an editor call is running: that toast is taken as one of the call's `messages` and is not shown.
- **The default screen.** The editor uses the entity's default edit screen; a menu entry's custom view or defaults template is not applied.
- **Not available** for `DocumentTerm` and `ConfigEntry`.
- Navigation is suppressed only for an action that answers at once. An action that answers later (a long-running one) and then navigates does move the user away from your page.
- **Speed.** A call costs what the same step costs on the screen: one or more server round trips with the whole record, and there is no call that runs several steps at once. One item line is three calls (`addLine`, the item, the quantity): about half a second on an idle server, more than a second on a busy one, and most of it is the server's answers. Set the quantity after the item's call, never before it: the item's logic sets the quantity back to zero. On a document with hundreds of lines, a step that recalculates every line (the document discount, deleting a line) takes seconds.
- **A screen the user scans into quickly** (a point of sale) must not call the editor on every scan or keystroke. Price the lines with [`nama.lookups.itemPrices`](#Many-items-in-one-call), keep them in the page, and build the document once when the user finishes: with one `nama.records.save` when the cases of [Saving a sales invoice from these prices](#Saving-a-sales-invoice-from-these-prices) cover the document, otherwise with the editor loop of the example above.

## The two record formats

| | Compact | Full |
|---|---|---|
| Used by | `nama.records`, the REST API, imports | `nama.editor` |
| A reference | A bare code: `customer: 'C-0001'` | An object: `customer: {entityType, id, code, name1, name2, ...}` |
| A reference that can point to several entity types (**Applicable For** of an access grid, **Reference** of a menu entry) | An object: `{entityType: 'User', code: 'admin'}`. A text there is **not read** and the field stays empty: a menu entry is saved without its reference, and a Web App is [refused](#Security-for-administrators) for its access line without **Applicable For** | The same object as any reference; `entityType` is required when you set one |
| A document's book and term | Read as `'<entity type>$#<code>'`: `book: 'SalesInvoice$#SINV'`. Saved in that form or as the bare code | An object, as any reference |
| A date | `'dd-MM-yyyy'`: `'18-12-2026'` | `'yyyy-MM-dd 00:00:00.000'`: `'2026-12-18 00:00:00.000'` |
| A date and time | `'yyyy-MM-ddTHH:mm:ss.SSS'`: `'2026-12-18T03:31:48.417'` | `'yyyy-MM-dd HH:mm:ss.SSS'`: `'2026-12-18 03:31:48.417'` |
| A time | `'HH:mm'` or `'HH:mm:ss'`: `'19:30'` | The time on 1 January 1970: `'1970-01-01 19:30:00.000'` |
| A tick | `true` / `false` | `true` / `false` |
| A number | A JSON number | A JSON number |
| An option of a list (enum) | The option's id as text: `'Allow'`. Its label on Nama's screens: [`nama.lookups.optionLabels`](#namalookupsoptionLabels) | The same |
| An attachment | Read as `{id, fileName, size}`. To set one: what [`nama.files.upload`](#namaui-print-openRecord-files-approvals) returned. To remove one: the text `'remove-attachment'` | `{attachmentInfo: {fileId, fileName, ...}, dataLength}`. To set one: assign what `nama.files.upload` returned |
| A field without a value | Absent | Absent from a new record: write the key yourself |
| Where it comes from | You may write it from scratch | Only from `editor.load` or `editor.newRecord` |
| On save | Sent fields are set; the server validates | The whole record is saved, after the screen's logic |

To tell them apart, look at any reference field: a string means compact, an object means full. A record obtained from one must never be passed to the other. To move from a list to editing, take the code from the compact record and call `nama.editor.load(type, code)`.

## nama.ui, print, openRecord, files, approvals

All of these except `nama.files` work inside Nama only.

```js
nama.ui.toast('Saved');                                              // type: 'success' (default), 'error', 'info', 'warning'
if (await nama.ui.confirm('Delete this line?', {yesNo: true})) { /* ... */ }
const customer = await nama.ui.pickRecord('Customer');               // {entityType, id, code, name1, name2}
const driver = await nama.ui.pickRecord('User', {value: current});   // the field opens showing the current record
if (driver !== undefined) filter.driver = driver;                    // undefined: cancelled, keep; null: emptied, clear
const day = await nama.ui.pickDate({value: '17-12-2026'});           // 'dd-MM-yyyy'
const note = await nama.ui.pickText({title: 'Note', label: 'Note', value: line.note});     // a text
const price = await nama.ui.pickNumber({title: 'Unit price', label: 'Price', value: 12.5}); // a number
nama.ui.busy(true); try { await work(); } finally { nama.ui.busy(false); }
```

- `toast` and `confirm` show plain text; HTML in the message is shown as text.
- A `success` or an `info` toast closes after 4 seconds and a `warning` after 8. An `error` stays until the user closes it. A click anywhere, in your page too, closes the toasts that are open. Up to 5 show together.
- `confirm` opens with the focus on **Cancel** (or **No**), and ignores Enter for its first half second, so the Enter that a barcode scanner sends does not answer the question.
- The `pick...` dialogs hold one field with **OK** and **Cancel**, and all four end the same way: **OK** resolves to the value, **OK** on an empty field to `null` (the user cleared it), and **Cancel**, Esc or the close button to `undefined` (keep what you had). `picked == null` is true for both of the last two; `picked === null` only for the cleared field. Use `pickText` and `pickNumber` where an old page called the browser's `prompt()`: that one still opens, but as the browser's own box, outside Nama's language and theme.
- The entity type of `pickRecord` is the name the entity has in the [REST API](/integration/nama-erp-api#API-Browser-Overview) and in the address of its screen (`Customer`, `SalesInvoice`, `User` for a Nama user), not the table's name. `value` is a record as `pickRecord` answered it, or `{code}`.
- `busy` is counted: call `busy(false)` once for each `busy(true)`. While a Nama dialog waits for the user (`confirm`, a `pick...` dialog, a question or a confirmation of `nama.editor`), the spinner is lifted and comes back when the dialog closes.

```js
await nama.openRecord('SalesInvoice', invoice.id);                           // over the page; {mode: 'navigate'} leaves the page
await nama.openRecord('Customer', 'C-0001');                                 // a code works too; an unknown code is a NamaError
await nama.openRecord('Customer');                                           // no id: the screen of a new record
await nama.openRecord('Customer', null, {mode: 'navigate'});                 // the same, leaving the page
await nama.openRecord('SalesInvoice', null, {defaults: {book: {code: 'SINV'}, customer: {code: 'C-0001'}, valueDate: '20-12-2026', remarks: 'From the portal'}});
link.onclick = () => nama.openRecord('Account', row.accountId, {mode: 'newTab'});              // another browser tab; the page stays
await nama.openRecord('VacationDocument', row.id, {onClose: () => loadList()});                // told when the user closes it
await nama.print({entityType: 'SalesInvoice', id: invoice.id, code: invoice.code});            // the form Nama chooses
await nama.print({entityType: 'SalesInvoice', code: 'SI-000123'}, 'SI-A4');  // a specific form: a Report Definition code or id
await nama.print({entityType: 'SalesInvoice', code: 'SI-000123'}, 'SI-A4', {format: 'PDF'});   // downloads the form as a file
await nama.print({entityType: 'SalesInvoice', code: 'SI-000123'}, null, {format: 'DOCX'});     // the form Nama chooses, as Word
```

- **`mode`** is `dialog` (default: the record's screen over the page), `navigate` (the page is left; coming back loads it anew) or `newTab` (the record's screen in another browser tab). Call `newTab` straight from the user's click: after an `await` the browser may block the new tab.
- **The id or code.** A text of 32 hex digits is always read as an id: dashed like a UUID (`ffff0001-885c-a91a-9100-0000ff47c99b`), without dashes, or with a leading `0x` as SQL Server prints it. Any other text is a code.
- **The promise** resolves once the screen was asked to open, not when it is closed. With `onClose` (`dialog` mode) the page is called when the user closes the screen, whatever was done in it: read your data again there. A record's screen has no address a page may build; use `openRecord`.
- **A new record** opens on the entity's default screen with that screen's own defaults; a menu entry's view is not applied. `defaults` (a new record only, in every `mode`) are values the screen then writes into its fields, in the order written, each followed by the field's own logic, as if the user had typed them. The user sees them and can change them before saving.
  - A text, a number or a tick as it is; a date as `'dd-MM-yyyy'`; a reference as `{code: '...'}` or its code as text.
  - A reference whose code is not found shows the screen's error and stays empty. An id the entity does not have is skipped. With an existing record `defaults` are not used.
  - A field id or a value that contains `--`, `:=` or `:@` rejects with a `NamaError`, and so does a reference without a `code`.
  - For lines, or for values the user must not see first, build the document with [`nama.editor`](#namaeditor).

**`nama.openMobileScreen(screen)`** opens one of Nama Mobile's own screens over the page, with the same user; the app's back button returns to the page. Use it where the app's screen does what the web screen cannot, such as recording attendance:

```html
<button onclick="nama.openMobileScreen('ElectronicAttendance').catch(e => nama.ui.toast(e.message, 'error'))">Attendance</button>
```

- `screen` is one of these codes, with the same letter case. The user needs the screen's module in the licence, not a menu entry for it.

| Screens | Codes |
|---|---|
| Basics | `ApprovalCase` · `Notification` · `GeneralAnnouncement` · `Dashboard` · `Customer` · `Currency` · `Reports` · `Remark` · `DetailedRemark` · `MeetingRemark` · `FormDoc1` ... `FormDoc4` · `HomeShortcut` |
| Employees | `EmployeeInfo` · `ElectronicAttendance` · `ElectronicAttendanceHistory` · `SystemAttendanceHistory` · `VacationRequest` · `LeavePermissionReq` · `HRLoanRequest` · `SalaryDocument` · `MissionDocument` · `FiringDocument` · `WorkStartingDocument` · `ResidenceRenewReq` · `HOExitReEntryVisaReq` |
| CRM and maintenance | `CRMVisit` · `CRMVisitHistory` · `CRMLead` · `CRMCall` · `CRMFollowUp` · `CRMQuestionair` · `MnVisit` · `MnMachine` · `MnOrder` · `MnNotice` |
| Sales and delivery | `SalesOrder` · `SalesInvoice` · `SalesQuotation` · `SalesQuotationRequest` · `SalesDocument` · `SalesReturn` · `InvItem` · `QueryItemDetails` · `UOM` · `Warehouse` · `Locator` · `DeliveryDocument` · `DeliveryOrders` · `PendingOrders` · `AssignDeliveryDocs` · `DLVDeliveryDocument` · `DLVDeliveryOrders` · `DriverTasksScreen` · `ElectronicReceiptVoucher` |
| Warehouse | `ItemDetails` · `PurchaseInvoice` · `AllocationFile` · `StockTransfer` · `StockTransferRequest` · `IssueStockTransfer` · `ReceiptStockTransfer` · `StockIssue` · `StockReceipt` · `ElectronicStockTaking` · `WMSPicking` · `WMSPackaging` · `WMSStockReceipt` · `WMSPutAway` · `WMSInventoryInquiry` |
| Service center | `SISalesOrder` · `SIReceipt` · `SIFinalDelivery` · `SIAllocation` |
| Device and user | `QRScannerIntegrator` · `Settings` · `loginDimensions` · `changePassword` · `Help_Screen` |

- The menu's actions, such as logout or clearing the app's data, are not screens and cannot be called. A Web App opens inside another page with [`nama.embedApp`](#A-page-inside-an-HTML-widget).
- The promise resolves once the screen is open, not when the user leaves it.
- It rejects with a `NamaError` in a browser, in an app version older than the command, for an unknown code, and when the licence does not include the screen.

`print` prints a **saved** record as the screen's print button does. For a layout the page draws itself (a receipt), a Web App page calls the browser's own `window.print()` with a print style sheet. In Nama Mobile the printed form opens in the app ([printing and downloads](#The-page-inside-Nama)).

**`format`** downloads the form as a file, as the screen's **Multi Printing** button does, in place of opening the print window: `PDF`, `DOCX` (Word), `XLSX` (Excel) or `PPTX` (PowerPoint). Any other value is refused. Forms related to the chosen form download too. The user's printing rights and the print limit apply, and the download counts as a print. In an endpoint or an entity flow, [`nama.formFile`](/integration/nama-server-api-for-groovy#The-printing-form-as-a-file) makes the same file to attach or email.

```js
// record.attachment of a compact record is {id, fileName, size}; in SQL the id is the attachment_id column
img.src = nama.files.url(item.attachment, {entityType: 'InvItem', purpose: 'thumbnail'});
```

`nama.files.url(file, {entityType, purpose})` takes the attachment object of a record, or its id as text, and returns the address of an attached file for `<img src>`, `<a href>` or `fetch`. `purpose` is `download` (default), `preview`, `thumbnail` or `print`. No purpose resizes a picture: where Nama holds no smaller copy of the file, `thumbnail` and `preview` answer the whole file, so size the `<img>` in CSS and add `loading="lazy"` to a long list of pictures.

```js
const blob = await new Promise(done => canvas.toBlob(done, 'image/png'));      // or a File from <input type="file">
const file = await nama.files.upload(blob, {fileName: 'signature.png'});       // {uploadId, fileName, size}
await nama.records.save('Customer', {code: 'C-0001', attachment: file});
```

`nama.files.upload(file, {fileName})` sends a `File` or a `Blob` to Nama and resolves to `{uploadId, fileName, size}`: the value to set in an attachment field. A `Blob` needs `fileName`; a `File` has its own. In `nama.records.save` pass it as above. In a `nama.editor` record assign it at the field's path (`record.attachment = file`) before `fieldChanged` or `save`.

To save the file from a Groovy endpoint, send the same object in the JSON body, and give it to `nama.set` as it arrived:

```js
await nama.app.call('receive', {order: 'SO-0001', photo: file});
```

```groovy
nama.set(order, 'attachment', body.photo)
```

`nama.approvals.open`, `canDecide`, `isCandidate` and `showHistory`, and `nama.refreshWidget(element)`, are described with a full example in [Buttons that act on records](/platform/bi/bi-reference-more-widget-types#Buttons-that-act-on-records).

## nama.gallery

The [File Gallery](/platform/documents-and-records/file-gallery) of a saved record, through the [REST API](/integration/nama-erp-api#Managing-a-Records-Gallery). It works in a page opened directly too.

```js
const gallery = await nama.gallery.list('Customer', 'C-0001');
// {entityType, recordId, readOnly, canAdd, canDelete, items: [{id, file: {id, fileName, size}, fileType, sortOrder, uploadedOn, uploadedBy}]}
gallery.items.forEach(item => addThumbnail(nama.files.url(item.file, {entityType: 'Customer', purpose: 'thumbnail'})));

await nama.gallery.add('Customer', 'C-0001', input.files[0]);                 // a File, a Blob, or an array of them
await nama.gallery.replace('Customer', 'C-0001', item, newFile);               // the file keeps its place
await nama.gallery.remove('Customer', 'C-0001', [item, otherItem]);
await nama.gallery.reorder('Customer', 'C-0001', [cover]);                     // cover first, the others keep their order
await nama.gallery.change('Customer', 'C-0001', {add: [...input.files], delete: [old], order: [cover]});
```

- **Saved at once,** without saving the record: no validations, no new version, one **Gallery Modified** line in its history, as the Gallery's own **Save** button does. `change` saves all its parts together, or none of them. Every call resolves to the Gallery as it is after it.
- **The user's permissions apply.** `readOnly`, `canAdd` and `canDelete` say what the user may do: hide what the server would refuse. A refusal rejects with a `NamaError` of status 403; a record that does not exist, 404.
- **A file** is a `File` or a `Blob` (uploaded first, before anything changes; a `Blob` needs a name, so upload it with `nama.files.upload(blob, {fileName})` and pass the result), what `nama.files.upload` answered, or `{url, fileName}` of a public address the server downloads.
- **A gallery file** is named by the item `list` answered, or by its `id`. Download it with `item.file`, not `item`: `item.id` names the file in the Gallery, `item.file.id` is its attachment.
- **`order`** names only the files to move. The ones it leaves out keep their order after them, and added files go last.

## Writing an HTML widget

A widget is a **DashBoard Widget** record of type HTML (**Administration → DashBoards → DashBoard Widget**). Its content is in **HTML Arabic** and **HTML English**; each user sees the one for their language. Both are templates run over the rows of the widget's query; the template syntax, the reserved column names and a complete example are in [HTML](/platform/bi/bi-reference-more-widget-types#HTML). What matters for scripts:

- A template that contains JavaScript or CSS starts with `<useCSSFriendlyBrackets/>` and writes its columns as `%{column}%`, because `{ }` would otherwise be read as a column. Every other template command takes the same brackets (`%{loop()}%`, `%{shortlinks}%`). A percent sign after a column is written twice: `+%{growth}%%` shows `+12.5%`.
- A button that opens a new record calls `nama.openRecord('<entity type>')`. A link written by the template's `creator` command (a new record with values filled in) needs `%{shortlinks}%` before it, so that it opens inside the new UI.
- With **HTMLOpenInIFrame** = `false` the HTML is placed straight into the dashboard page, next to every other widget, and its scripts run again each time the widget is drawn. So wrap every script in `(() => { ... })();`, find your own elements from `document.currentScript` and not by an id, and prefix your CSS classes. With `true` the widget is a page of its own in a frame, which suits a complete page with its own styles.
- A widget has no server endpoints: reading `nama.app` in a widget throws. Its data comes from its query, `nama.records` and `nama.lookups`. If it needs its own SQL beyond the widget query, or server logic, make it a Web App and [show it on the dashboard](#A-Web-App-page-on-a-dashboard).

```html
<useCSSFriendlyBrackets/>
<div class="acme-stock" data-item="%{itemCode}%">
  <b>%{itemCode}%</b> <span class="acme-stock-qty">...</span>
</div>
<script>
  (() => {
    const box = document.currentScript.previousElementSibling;
    const qty = box.querySelector('.acme-stock-qty');
    nama.records.listSystemTable('ItemDimensionsQty', {
      criteria: 'dimensions.item.code,Equal,' + box.dataset.item + ',AND;',
      groupBy: ['dimensions.item'], fields: ['data.netWithReservation']
    }).then(page => {
      qty.textContent = page.records.length ? page.records[0].data.netWithReservation : 0;
    }).catch(e => { qty.textContent = e.message; });
  })();
</script>
```

### A Web App page on a dashboard

Use a widget of type **Web App**: choose the app in **Web App** and, for a page other than the entry file, write its path in **Web App Page** (`board.html?station=B1`). No HTML and no query are needed ([Web App widget](/platform/bi/bi-reference-more-widget-types#Web-App)). The page gets its own `nama`, bound to that app, as in the app opened from the menu, and it stays loaded while the dashboard is refreshed or its filters change.

#### The dashboard's filters

`nama.dashboard` is there only in a page that a Web App widget shows; everywhere else it is `null`.

| Member | Value |
|---|---|
| `nama.dashboard.filters` | The current values, by filter code: every filter of the dashboard, default values included, plus the widget's own inputs by their id. A filter that is not set is absent |
| `nama.dashboard.onFiltersChange(listener)` | Calls `listener(filters)` with all the values each time one of them changes. Returns a function that ends it |

```js
function load(filters) {
  const period = filters.PERIOD;                       // {from: '01-12-2026', to: '31-12-2026'} or undefined
  return nama.app.call('sales', {from: period?.from, to: period?.to, branch: filters.BRANCH?.code});
}
load(nama.dashboard?.filters ?? {});                   // also works when the app is opened from the menu
nama.dashboard?.onFiltersChange(load);
```

| Filter | Its value |
|---|---|
| Text, option, number, tick | As it is |
| Date | `'dd-MM-yyyy'` |
| Date range | `{from, to}`, each `'dd-MM-yyyy'`; an open end is `null`. A period such as *this month* arrives as its two dates |
| Reference | `{entityType, id, code, name1, name2}` |
| A filter that takes several values | An array of the above |
| The user clicked a chart point that has no value | `null`: the records without a value are wanted |

The values come from the user's browser: a server endpoint must check them like any other input.

#### A page inside an HTML widget

Use `nama.embedApp` when the page shares its widget with other HTML. `nama.embedApp(container, appCode, path?)` puts a page of a Web App in a frame inside `container` and returns the frame. The page gets its own `nama`, bound to that app: `nama.app.call`, `nama.openRecord`, the language and the theme work as in the app opened from the menu. The whole widget (its query can be `select 1 x`; **HTMLOpenInIFrame** = `false`):

```html
<useCSSFriendlyBrackets/>
<div style="height:100%"></div>
<script>nama.embedApp(document.currentScript.previousElementSibling, 'SALES', 'board.html?station=B1');</script>
```

- `path` is a path inside the app, with its parameters; without it the entry file opens. A path that leaves the app throws.
- The page fills the widget from edge to edge, and the widget's export buttons are not shown.
- The page loads again each time the widget is drawn: a refresh of the dashboard or of the widget, a change of the theme, a return to the dashboard or to its tab. Calling `embedApp` again on the same container replaces the page.
- In a widget with **HTMLOpenInIFrame** = `true` call `window.parent.nama.embedApp(...)` and give `html`, `body` and the container a height of 100%.

**The dashboard's inputs.** Such a page has no `nama.dashboard`. To pass it the inputs, give the widget the same inputs, return them as columns of its query, and build the path from them:

```html
<useCSSFriendlyBrackets/>
<div style="height:100%" data-date="%{d}%" data-user="%{u}%"></div>
<script>
  (() => {
    const box = document.currentScript.previousElementSibling;
    const query = new URLSearchParams({date: box.dataset.date});
    if (box.dataset.user) query.set('user', box.dataset.user);
    nama.embedApp(box, 'SALES', 'board.html?' + query);
  })();
</script>
```

The widget's query is `select format(cast({date} as date), 'dd-MM-yyyy') d, isnull({user}, '') u`. The dashboard asks for its inputs when it opens, and the page loads with what the user entered.

**An app as a tab or as the home page.** Make a dashboard that holds this one widget over all its rows and columns and tick **Hide Dashboard Toolbar**. Add it as a tab of a tabbed dashboard, or choose it as the user's or the security profile's home dashboard ([How users reach a dashboard](/platform/bi/bi-menu-licence-and-access#How-users-reach-a-dashboard)).

### Dashboard widgets inside a Web App

`nama.dashboards.showWidget(container, widgetCode, options?)` shows a dashboard widget inside an element of the app's page, without a frame. The widget looks and works as on a dashboard: a click filters, and its menus, exports and drill-downs open. It works in a page of a Web App that is open inside Nama.

```html
<div style="display:flex; gap:12px">
  <div id="chart" style="flex:1; height:320px"></div>
  <div id="list" style="flex:1; height:320px"></div>
</div>
<script type="module">
  const chart = await nama.dashboards.showWidget(document.getElementById('chart'), 'SALES-BY-MONTH', {group: 'sales', filters: {PERIOD: 'ThisMonth'}});
  await nama.dashboards.showWidget(document.getElementById('list'), 'SALES-LIST', {group: 'sales'});
  chart.onFiltersChange(filters => document.title = filters.BRANCH?.name1 ?? 'All branches');
</script>
```

- `widgetCode` is the code of the **DashBoard Widget** record.
- `options.group`: the widgets of the page that have the same group name share their filters, as on one dashboard. Without a group, a widget keeps its own filters.
- `options.filters`: the values to start with.
- **Give the container a height.** The widget fills it.
- Calling it again on the same container replaces the widget. Removing the container from the page removes the widget.

It answers with an object:

| Member | What it does |
|---|---|
| `filters` | The current values of the group's filters, by filter code, default values included. A filter that is not set is absent. The values are those of [the dashboard's filters](#The-dashboards-filters) |
| `setFilters({CODE: value})` | Sets the filters you name, leaves the others, and loads the group's widgets again. `null` clears a filter; one that has a default value goes back to it |
| `onFiltersChange(listener)` | Calls `listener(filters)` each time a value changes, by the user or by the page. Returns a function that ends it |
| `refresh()` | Loads the data again. Nothing else does for a single widget: it has no refresh period in an app |
| `remove()` | Takes it off the page |

Write a value to `setFilters` in the form `filters` gives it. Two short forms are accepted too: a reference as `{code: 'B1'}`, and a date range as the name of a period (`'ThisMonth'`, `'PreviousMonth'`, `'Last30'`).

`showWidget` rejects with a `NamaError` when:

- no widget has that code;
- the user may not view the widget. The user's view rights apply as on a dashboard;
- the widget's type is **Web App**. Use `nama.embedApp` to show an app.

**Styles.** The page's CSS does not reach the widget, and Nama's CSS does not reach the page. The widget takes the user's theme, dark mode and language.

**CSP.** An app with a **Content Security Policy** must allow `'unsafe-inline'` in `style-src` and `'self'` in `font-src`.

**HTML widgets.** An **HTML** widget that has a script needs **HTMLOpenInIFrame** = `true` to work in an app. Without it the script runs but finds none of the widget's elements. An HTML widget without a script works either way.

### Whole dashboards inside a Web App

`nama.dashboards.show(container, dashboardCode, options?)` shows a whole dashboard in the same way, with its filter bar, tabs, exports and refresh periods.

```html
<div id="sales" style="height:700px"></div>
<script type="module">
  const sales = await nama.dashboards.show(document.getElementById('sales'), 'SALES', {filters: {PERIOD: 'ThisMonth'}});
  sales.onFiltersChange(filters => document.title = filters.BRANCH?.name1 ?? 'All branches');
</script>
```

Everything in [Dashboard widgets inside a Web App](#Dashboard-widgets-inside-a-Web-App) applies: the options, the object it answers with, the container's height, the styles, the CSP and the HTML widgets. What differs:

- `dashboardCode` is the code of the **DashBoard** record. `show` rejects when no dashboard has that code or the user may not view it. Widgets the user may not view are left out.
- A dashboard and single widgets that have the same `group` filter each other. The dashboard's filter bar then offers the filters of the whole group.
- For a dashboard without its bar, tick **Hide Dashboard Toolbar** in its record. The tabs of a tabbed dashboard stay.
- The user cannot collapse widgets, choose a design or open the records of the dashboard from there.
- A **Web App** widget that shows the same app gives a message in its place, because the app would open inside itself without end.

## Web App: the record and its files

A Web App is one record (**Administration → DashBoards → Web App**). Its **code** is the app's address, so it cannot be `_sdk` and cannot contain `/`, `\`, `?` or `#`.

::: warning Keep the sources in version control
Nama keeps no versions of a Web App: a save or a push replaces its files, and the old content cannot be brought back from Nama. The app's repository (git on GitHub, or any other version control the user prefers) is its only history and backup.

- **New app:** create its folder inside a repository. If the user has none, recommend one and offer to run `git init`.
- **App that exists only on the server:** download it first with `<prefix>DownloadWebAppZip`, unzip it into a repository and commit it as is, then change it.
- **Every change:** make it in the repository, commit, then push to Nama. Never change a file only on the server.
:::

| Field | Meaning |
|---|---|
| **Entry File** | The page served at `apps/<code>/`. Default `index.html` |
| **Route Unknown Paths To The Entry File** | For single-page apps; see [Unknown paths](#Unknown-paths-and-single-page-apps) |
| **Full Screen** | Hide Nama's header and side menu while the app is open |
| **Files** | One line per file: **Path**, and either **Text Content** or **Attached File**. **Content Type**, **File Size (Bytes)** and **SHA-256 Fingerprint** are filled by the system |
| **Security (Access Control)** | Who may open the app; see [Security](#Security-for-administrators) |
| **Content Security Policy (CSP)** | Optional, on its own tab; see [Caching and CSP](#Caching-and-CSP) |

An app is served only after its record has been saved; a draft is not served. The **Try the App** button on the screen opens the saved app inside Nama (`#/apps/<code>`) in a new browser tab; while the record is new or has unsaved changes it answers *Cannot perform action before saving changes* («لا يمكن تنفيذ الأمر قبل حفظ التغيرات»).

### Project layout

```text
index.html              the entry file
css/app.css
js/app.js
img/logo.png
server/top-items.sql    endpoint "top-items"
server/orders/new.groovy  endpoint "orders/new"
```

- A path is relative, with `/` between folders: no leading `/`, no `\`, no empty part, no `.` or `..` part.
- The first part cannot be `_meta` or `api` (any letter case): those names belong to the server.
- Paths are unique whatever the letter case: `js/App.js` and `js/app.js` cannot both exist. A request must still use the path exactly as stored, letter case included.
- Files under `server/` are never sent to the browser: a request for one answers 404. They run as [server endpoints](#Server-endpoints). The entry file cannot be under `server/`.
- A file cannot be empty.
- The content type is decided by the extension: `html`, `htm`, `css`, `js`, `mjs`, `json`, `map`, `svg`, `png`, `jpg`, `jpeg`, `gif`, `webp`, `ico`, `woff`, `woff2`, `ttf`, `otf`, `txt`, `md`, `csv`, `xml`, `wasm`, `pdf`, `mp3`, `mp4`, `webm`. Anything else is served as `application/octet-stream`.

Inside the app, link everything with relative URLs (`css/app.css`, `img/logo.png`). Files are served with `GET` and `HEAD` only (any other method answers 405), to logged-in users the access grid lets in: 401 when not logged in, 403 when the grid refuses, 404 for an unknown app, an app that was never saved, or an unknown file.

A minimal app:

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Top items</title>
  <script src="../_sdk/nama.js"></script>
  <link rel="stylesheet" href="css/app.css">
</head>
<body>
  <ul id="list"></ul>
  <script>
    document.documentElement.lang = nama.lang;
    document.documentElement.dir = nama.dir;
    // server/top-items.sql of this app selects the columns itemCode and quantity
    nama.app.call('top-items', {fromDate: '01-12-2026'}).then(rows => {
      for (const row of rows) {
        const li = document.createElement('li');
        li.textContent = row.itemCode + ' - ' + row.quantity;      // textContent, never innerHTML with data
        document.getElementById('list').appendChild(li);
      }
    }).catch(e => nama.hosted ? nama.ui.toast(e.message, 'error') : alert(e.message));
  </script>
</body>
</html>
```

### Unknown paths and single-page apps

With **Route Unknown Paths To The Entry File** ticked, a request for a path that is not a file of the app **and has no file extension** (`apps/SALES/orders/15`) answers with the entry file, so a client-side router can read the path. A missing path with an extension (`apps/SALES/js/old.js`) is still a 404.

The entry file is then served at addresses of any depth. So that its relative URLs keep working there, the server adds `<base href=".../apps/<code>/">` right after `<head>` whenever it answers an inner path with the entry file: `../_sdk/nama.js`, `css/app.css` and every other relative URL resolve from the app's root, exactly as at `apps/SALES/`. Write the page as usual; nothing is needed in it. Two things follow from the `<base>`:

- An entry file that has its own `<base>` tag is sent unchanged: its relative URLs are then yours to get right.
- At an inner path, a relative link resolves from the app's root, not from the address shown: `<a href="#top">` leads to `apps/SALES/#top`. Build in-page links in your router, or with `location.pathname`.

**Routing with the hash or the query string** (`apps/SALES/#/orders/15`, `apps/SALES/?order=15`) needs neither the tick nor the `<base>`: the page address never changes depth. A link from Nama passes query parameters through: `#/apps/SALES?order=15`.

Inside Nama the address is passed one way: `#/apps/SALES/orders/15?x=1` opens the page at `apps/SALES/orders/15?x=1`, and the browser's Back and Forward buttons move between such links. Navigation the page does by itself is not written back to Nama's address, so a reload returns to the last address Nama opened.

### Caching and CSP

- The entry file is revalidated on every load, so a new version of the app shows up at once.
- Every other file is also revalidated on every load (the browser sends the fingerprint it holds and gets a short "not modified" answer). That is correct without any work from you.
- To skip even that request, add the file's SHA-256 fingerprint to its URL: `js/app.js?v=<sha256>`. A URL whose `v` equals the file's current fingerprint is kept by the browser for a year; any other `v` is treated as no `v`. The fingerprint is the `sha256` the file operations return.
- Endpoint answers are never cached.
- **Compression.** A text file of the app (HTML, scripts, styles, JSON, SVG, XML) and a text answer of an endpoint travel gzip-compressed when they are 2048 bytes or more and the caller accepts gzip, as every browser does. Nothing changes in the page: the browser unpacks them. Outside a browser, ask for it (`curl --compressed`). Images, fonts and archives travel as stored.
- **Content Security Policy (CSP)**: when filled, its text is sent as the `Content-Security-Policy` header with every HTML file of the app. It must allow everything the page uses: `'self'` for the app's files and the SDK, each CDN host, and inline scripts if the page has any.

### The page inside Nama

Inside Nama the page runs in a frame of Nama's own address, with no sandbox. What follows from that:

- **Links.** A link that leaves the app takes `target="_blank"` and opens in a new browser tab. Never use `target="_top"` or `target="_parent"`: they replace Nama itself. A Nama record opens with `nama.openRecord`. A `tel:` or `mailto:` link works as on any page: the browser hands it to the device's phone or mail program, and the page and Nama stay as they are. Nama Mobile does the same for `tel:`, `mailto:`, `sms:`, `geo:`, `whatsapp:` and `https://wa.me/...` links, in Web Apps and in HTML widgets; app versions up to 3.1.59 (198) on Android show `ERR_UNKNOWN_URL_SCHEME` in place of the page.
- **Printing and downloads.** In a browser, `window.print()` prints the app's page, and a file the page builds (a Blob address with `<a download>`) is downloaded, as on any page.
- **Printing and downloads in Nama Mobile.** `nama.print`, a link to a report's PDF (`runreport.rpt`) and a link from `nama.files.url` open the file in the app, in the user's own session. A PDF opens in a viewer with print and share buttons; another file type opens in the device's program for it. When the server refuses, the app shows its message. The page needs no code of its own for this: call `nama.print` as in a browser.
- **Storage.** `localStorage` and `sessionStorage` work. They are one store for Nama itself, every Web App and every HTML widget of the server: start every key with the app's code (`SALES:draft`) and never clear the whole store.
- **Timers and the page's life.** The page lives while the user is on it. When the user moves to another Nama screen the frame is removed with its timers and everything it held in memory; coming back loads the page anew. So a `setInterval` that refreshes data needs no cleanup, and whatever must survive goes to storage or to the server.
- **Fonts and style sheets.** Keep fonts as files of the app (`fonts/brand.woff2` with `@font-face`): the page then asks no other server. A style sheet from another host cannot always carry an `integrity` hash (a fonts service answers each browser differently); when the app has a CSP, name that host in `style-src` and `font-src`.

## Server endpoints

A Web App page calls its own endpoints with `nama.app.call(name, body)`:

- `name` runs `server/<name>.sql` if that file exists, otherwise `server/<name>.groovy`, otherwise the call rejects with status 404.
- A name is letters, digits, `-` and `_`, with `/` between folders (`orders/new` → `server/orders/new.groovy`). No dots, no spaces. Names are case-sensitive.
- The call is a `POST` and nothing else: any other method is answered 405. Everything the endpoint needs goes in the body: the SDK cannot add a query string to the address.
- The app's access grid is checked on every call. The request body is at most 20 MB (413 above that).
- `call` resolves to the parsed JSON, to a string for a text answer, or to a `Blob` for anything else. `nama.app.request(name, body)` resolves to `{data, status, truncated, headers}`.
- An answer with a status of 400 or above rejects with a `NamaError` carrying the `status` and the server's text in the user's language.

**Outside a page** (a script, `curl`, a test) the same endpoint is `POST <Nama address>/apps/<code>/api/<name>`, with the session cookie of a logged-in user, `Content-Type: application/json` and the JSON body. A page never uses this address: it calls `nama.app.call`.

```bash
curl -s -X POST "https://your-server/erp/apps/SALES/api/top-items" \
  -H "Cookie: JSESSIONID=..." -H "Content-Type: application/json" -d '{"fromDate": "01-12-2026"}'
```

The answer is the endpoint's own, with no envelope: for a SQL endpoint the JSON array of rows, with status 200. A refusal answers `{"error": "<text>", "errors": [...]}` with its status: 401 without a session, 403 when the access grid refuses the user, 404 for an unknown app or endpoint, 405 for a method other than `POST`, 409 when a Groovy endpoint's save asks a question.

### SQL endpoints

`server/<name>.sql` holds **one read-only `SELECT`** for SQL Server, with `{...}` placeholders. The body of the call is one JSON object; its keys are the parameters.

```sql
-- server/sales-by-customer.sql
select top (20) c.code customerCode, c.name1 customerName1, c.name2 customerName2,
       count(*) invoices, sum(i.netValue) netValue
from SalesInvoice i
join Customer c on c.id = i.customer_id
where i.commitedBefore = 1
  and {[xBetween],i.valueDate,fromDate,toDate}
  and {xIN,c.code,customers}
  and {x=,i.branch_id,loginBranchId}
  and ({legalEntityNotUsedInSecurity} = 1 or {xIN,i.legalEntity_id,accessibleLegalEntityIds})
group by c.code, c.name1, c.name2
order by netValue desc
```

```js
const rows = await nama.app.call('sales-by-customer', {fromDate: '01-12-2026', toDate: '31-12-2026', customers: ['C-0001', 'C-0002']});
// [{customerCode: 'C-0001', customerName1: '...', customerName2: '...', invoices: 12, netValue: 48250.5}, ...]
```

Table and column names are the database's own: the MCP tool `<prefix>GetEntitySchema` lists them for an entity.

**Placeholders**

| Form | Becomes | When the parameter is missing or `null` |
|---|---|---|
| `{name}` | One bound value | Binds `NULL`, so `col = {name}` matches nothing |
| `col in ({name})` with an array | `col in (?,?,?)` | An **empty array is refused** (400): use `xIN` |
| `{xIN,col,name}` | `col in (?,?,?)`; a single value works too | No filter (`1 = 1`), also for an empty array |
| `{x=,col,name}`, and `x<>`, `x>`, `x>=`, `x<`, `x<=` | `col = ?` | No filter. An empty text `""` is a value, not "missing" |
| `{[xBetween],col,from,to}` | `col >= ? and col <= ?` | Each side is dropped when its value is missing, `null` or `""`; both missing: no filter |
| `{xBetween,col,from,to}` | `col > ? and col < ?` | The same. `[` and `]` make that side inclusive: `{[xBetween,...}`, `{xBetween],...}` |

- A parameter the SQL names but the body does not send is `NULL`.
- A parameter may be used several times.
- In `xIN` and `x=` forms the column may be an expression with commas; the parameter name is what follows the last comma. In `xBetween` forms the column must not contain a comma.
- **Every `{` in the file starts a placeholder**, also inside a text literal or a comment. Never write braces for anything else.
- `{!name}` (pasting text into the statement) is refused: a file that contains `{!` fails every call.
- Values are always bound, never pasted into the statement, so no value can change the query.

**The body**

- Empty, or one JSON object sent as `application/json` (the SDK does that). An array, a text or a number as the whole body is refused (400).
- A value is a text, a number, `true`, `false`, `null`, or an array of those. A nested object is refused.

| JSON value | Bound as |
|---|---|
| Number without a fraction | Integer |
| Number with a fraction | Exact decimal |
| `true` / `false` | Bit |
| Text shaped like an id: 32 hex digits, `0x` + 32 hex digits, or a dashed UUID | A record id. So an id from a SQL row, from `nama.records` or from `nama.ui.pickRecord` can be sent back as it is |
| Text shaped like a date: `dd-MM-yyyy` (what `nama.ui.pickDate` returns) or `yyyy-MM-dd` | Date |
| Text shaped like a date and time: `yyyy-MM-dd HH:mm[:ss[.fff]]`, `yyyy-MM-ddTHH:mm[:ss[.fff]]`, `dd-MM-yyyy HH:mm[:ss]` | Date and time, server local time |
| Date and time with a zone: `2026-12-17T10:20:30.000Z` (JavaScript `toISOString()`) | Date and time converted to the server's time zone |
| Any other text | Text |

Text in exactly one of those shapes cannot be sent as text (a 32-hex-digit code would be bound as an id). For that case use a Groovy endpoint.

**Session parameters.** The server fills these on every call, and the page cannot send or override them: a body key with one of these names is replaced by the server's value, and any other body key that starts with `login` or `currentReplicationSite` is refused (400). This is how a query limits itself to "my branch" in a way the page cannot fake.

- User: `loginUserId`, `loginUserCode`, `loginUserName1`, `loginUserName2`, `loginEmployeeId`.
- For each login dimension `<Dim>` = `LegalEntity`, `Sector`, `Branch`, `Department`, `AnalysisSet`:
  - `login<Dim>Id`, `login<Dim>Code`, `login<Dim>AltCode`, `login<Dim>Name1`, `login<Dim>Name2`: the one the user chose at login or later in the dimensions dialog (`nama.loginDimensions()`). All `NULL` when the user chose none, so `{x=,i.branch_id,loginBranchId}` filters nothing for that user;
  - `accessible<Dim>Ids`: the list of ids dashboards and reports filter with. Use it together with the next one;
  - `<dim>NotUsedInSecurity` (`legalEntityNotUsedInSecurity`, `branchNotUsedInSecurity`, ...): `1` when this login sees the records of every value of the dimension, as in Nama's own lists: the dimension is not used in security, or the user logged in with none or with a public one. **The filter that shows what Nama's lists show** is `({branchNotUsedInSecurity} = 1 or {xIN,i.branch_id,accessibleBranchIds})`. The list alone hides records from a user who logged in with a public dimension;
  - `public<Dim>Id`: the id of that dimension's public value.
- Language: `loginLanguage`, `originalLoginLanguage`.
- Also filled by the server, so never use these names for parameters of your own: `guiServerURL`, `externalServerURL`, `currentGUIURL`.

They are the names reports use: [Built-in system parameters](/platform/reports/reports-namarep-reference#Built-in-system-parameters).

**The answer** is a JSON array, one object per row, keys in column order. No rows: `[]`.

| SQL value | JSON |
|---|---|
| `NULL` | `null` (the key is always present) |
| An id (`binary(16)`) | Text: 32 upper-case hex digits |
| `date` | `"yyyy-MM-dd"` |
| `datetime` | `"yyyy-MM-dd HH:mm:ss"`, server local time |
| `numeric`, `decimal`, `money` | Number, without trailing zeros |
| `int`, `bigint`, `float` | Number |
| `bit` | `true` / `false` |
| Text | Text |

Give every expression an alias: the key is the alias as written. A column without a name is `column<position>`, and a repeated name gets `_2`, `_3`.

**A list inside a row.** A sub-query that ends with `FOR JSON PATH` is accepted as a column: `(select l.code, l.netValue from ... for json path) lines`. Its value arrives as **text**, and `null` when the sub-query has no rows: read it with `JSON.parse(row.lines || '[]')`. The values inside that text are written by SQL Server, not by the table above: a `date` is `"2026-04-22"` and a `decimal` keeps its scale (`19061.0000000000`).

**Limits**

- **Read-only.** The file must be exactly one `SELECT` (CTEs, `UNION` and sub-queries are fine). Anything else is refused: `INSERT`, `UPDATE`, `DELETE`, `MERGE`, DDL, `EXEC`, `SET`, `DECLARE`, several statements, `SELECT ... INTO`, `OPENQUERY`, `OPENROWSET`. So is a statement the checker cannot read (status 500, *Could not parse the SQL statement, rewrite it as a plain SELECT*): use `STRING_AGG`, not `FOR XML PATH`. The statement also runs in a transaction that is always rolled back.
- **Rows.** At most 10000 rows. A longer result is cut, and `nama.app.request(...)` answers `truncated: true`. The server setting `webapp.sql.max.rows` in `nama.properties` changes the limit.
- **Time.** The query is stopped after the number of seconds in the Global Config field [Max Seconds To Execute Dashboard Query](/platform/global-config/global-config-performance), or after 60 seconds when that field is empty. The call then rejects with status 500 and a [message](#Messages-you-may-see) that names the limit. The limit is per call.
- **Parameters.** SQL Server accepts at most 2100 bound values in a statement; keep lists well below that.
- **Size.** The answer has no size limit of its own, and it travels [compressed](#Caching-and-CSP). A query that returns tens of megabytes is the one that meets the time limit.
- **Stay inside the three.** Filter on the server by parameters (a date range, a branch, the user's own records) so that one call reads what one view shows; read a long history in parts, [a few calls at once](#What-every-nama-call-shares), each within the limits.
- **Security.** A SQL endpoint reads the tables directly: entity security, field security and record dimensions do **not** apply. Filter by the session parameters yourself, and see [Security](#Security-for-administrators).

### Groovy endpoints

`server/<name>.groovy` holds a class that implements `WebAppEndpoint`. It is server-side Groovy with the same reach as a [Groovy entity flow](/entity-flows/core/EAGroovyAction): use it when an endpoint must write, call Nama's own logic, or return something a `SELECT` cannot. It reads and saves records with the `nama` object: see [Nama Server API for Groovy](/integration/nama-server-api-for-groovy).

```groovy
class Hello implements WebAppEndpoint {
    Object handle(WebAppRequest req) {
        def body = req.json()                       // a Map for {"name": "..."}; null for an empty body
        if (!body?.name) {
            req.response.status(400)
            return [error: 'name is required']
        }
        return [message: "Hello ${body.name}", user: req.user().code]
    }
}
```

```js
const answer = await nama.app.call('hello', {name: 'Sara'});      // {message: 'Hello Sara', user: '...'}
```

When the endpoint sets a status of 400 or above, the call in the page rejects: the `NamaError` message is the `error` or `message` key of a JSON answer, or the text of a text answer. So `nama.app.call('hello', {})` rejects with status 400 and the message `name is required`.

- Any class name. Helper classes may sit in the same file; the first class that implements `WebAppEndpoint` runs. A file without such a class fails.
- A new instance handles each call. Keep no state in fields or statics.
- `WebAppEndpoint`, `WebAppRequest` and `nama` need no import. Records are read, saved and deleted with [`nama`](/integration/nama-server-api-for-groovy), which stays the same across Nama releases; Nama's other server classes can change in any release.
- The body may be anything: `nama.app.call` sends an object or array as JSON, and a string, `Blob`, `FormData` or `ArrayBuffer` as it is.

| `WebAppRequest` | Returns |
|---|---|
| `req.json()` | The body parsed as JSON: a `Map`, a `List` or a single value; `null` for an empty body. Numbers with a fraction are `BigDecimal`. Invalid JSON answers 400 |
| `req.text()` | The body as UTF-8 text (`""` when there is none) |
| `req.bytes()` | The raw body |
| `req.query('name')` | The value of a `?name=` parameter of the request address, or `null`. A call made through `nama.app` has only the login dimensions there (`leg`, `sc`, `br`, `dep`, `an`): read them with `nama.branch` and its siblings instead |
| `req.header('Name')` | A request header, or `null`. Cookies, `Authorization` and API key headers are never passed to the endpoint |
| `req.method()`, `req.contentType()` | The request's method and content type |
| `req.user()` | The logged-in user |
| `req.response` | `.status(int)`, `.contentType(String)`, `.header(name, value)`, chainable |

| Returned | Answer |
|---|---|
| `null` | Status 204, no body |
| A text | `text/plain`, status 200 |
| `byte[]` | `application/octet-stream`, status 200 |
| Anything else (Map, List, number, boolean) | JSON, status 200 |

The status and the content type are those defaults unless `req.response` set them. In the JSON, an id is dashed lower-case UUID text, a date is `"yyyy-MM-dd"`, a date and time `"yyyy-MM-dd HH:mm:ss"`, and an entity or a reference becomes `{entityType, id, code, name1, name2}`, a reference and not the record. A group of fields of a record (`order.money`, a line) becomes an object of its own fields, with its references as above, and an attachment `{id, fileName, size}`. To return a record's data, build a Map with the fields the page needs, or use [`nama.toMap`](/integration/nama-server-api-for-groovy#The-rest).

**Transaction and errors**

- The whole call runs as the calling user in **one transaction**. Returning normally **commits**, also after `req.response.status(400)`. **Throwing rolls everything back.** So to refuse a request after having written something, call `nama.fail('message')` (400) or `nama.fail('message', 403)` / `404`: it rolls back and answers with your text.
- Any other exception answers status 500 with the text *Web app endpoint {0} failed: {1}* («فشل تنفيذ نقطة نهاية تطبيق الويب {0}: {1}»), where `{0}` is `<app>/<name>` and `{1}` the exception's message. A failure raised by Nama's own code, such as a refused save, answers 400 with its own messages in the user's language.
- A save that meets a validation of type **Confirm** answers **409** with the question as the message: the page asks the user and calls again, and the endpoint then saves with `nama.save(record, [confirmed: true])`. See [Save, approvals and questions](/integration/nama-server-api-for-groovy#Save-approvals-and-questions).
- A file that does not compile answers 500 with the compiler's text and line numbers.
- The code is not sandboxed: it can do whatever the server can. See [Security](#Security-for-administrators).

## Deploying

Deploy from the app's repository, as the version control rules in [Web App: the record and its files](#Web-App-the-record-and-its-files) say: deploying means making the app's files on the server equal to the committed folder.

Both ways below run as the calling user under the security of the **Web App** entity, and a call changes everything it was asked to or nothing.

### With the MCP tools

The tools are added to an [AI Tool Definition](/modules/ai/ai-tool-definitions) by its **Add Report Tools** button, and reach a client through the [Nama ERP MCP Server](/modules/ai/ai-mcp-server). `<prefix>` is the definition's own prefix.

| Tool | Does |
|---|---|
| `<prefix>ListWebApps` | The apps you may view: code, names, entry file, file count |
| `<prefix>ListWebAppFiles(app)` | Every file: `path`, `contentType`, `size`, `sha256`, `binary` |
| `<prefix>GetWebAppFile(app, path, offset?, maxChars?, download?)` | A text file's content (in parts for a long file), or a one-time download link for a binary file |
| `<prefix>PutWebAppFiles(app, files, createIfMissing?, name1?, name2?)` | Creates or replaces the files sent; other files stay. Each file is `{path, text}` or `{path, base64}` or `{path, uploadId}`, plus an optional `expectedSha256` |
| `<prefix>EditWebAppFile(app, path, oldText, newText, expectedSha256?)` | Replaces one piece of text in a text file. `oldText` must occur exactly once |
| `<prefix>DeleteWebAppFiles(app, paths)` | Deletes files |
| `<prefix>UploadWebAppZip(app, uploadId or zipBase64, createIfMissing?)` | Replaces **all** files of the app with the content of a zip |
| `<prefix>DownloadWebAppZip(app)` | A one-time download link for the whole app as a zip |
| `<prefix>GetHtmlWidget(code)` | An HTML widget's names, titles, query, **HTML Arabic**, **HTML English**, inputs and frame setting |
| `<prefix>PutHtmlWidget(code, htmlArabic?, htmlEnglish?, dataSource?, openInIFrame?, chartTitle?, englishChartTitle?)` | Changes only what is passed; each value replaces the whole field. The widget must exist and be of type HTML |

A binary file (an image, a font) goes as `base64`. For a large one, or a zip, get a link with `<prefix>PrepareAttachmentUpload`, upload the file to it, and pass its token as `uploadId`. Download links work once and for a few minutes.

**Warnings.** The answer of an upload (`PutWebAppFiles`, `EditWebAppFile`, `UploadWebAppZip`, and the same operations over HTTP) can hold `warnings`, a list of texts. The files are saved all the same. The checks go by how the text looks, so they can be wrong: fix each point, or tell the user why it is right as it is.

| Warning about | What to do |
|---|---|
| No **Allow** line in the access grid | Every logged-in user can open the app. Ask the user who may open it, and have them add the lines on the record's screen |
| A key or a password in a file | Take it out of the code, and tell the user to revoke it: the app and its backups already hold it |
| A query on documents with no filter on the login | Add the filter of the [session parameters](#SQL-endpoints) |
| A query on documents that does not check `commitedBefore` | Add `commitedBefore = 1`, or drafts that were never saved are counted |
| Internal classes of Nama in a Groovy endpoint | Use the [`nama` object](/integration/nama-server-api-for-groovy) where it can do the same |
| `nama.save` without `confirmed` | Ask the user on status 409, and call again with `confirmed: true` |

The checks on files cover the files of that upload only; the access grid is checked each time.

**The push loop**

1. `ListWebAppFiles`: note each file's `sha256`.
2. Compare with the SHA-256 of each local file. Send only the files that differ, in one `PutWebAppFiles` call, each with `expectedSha256` set to the value from step 1 (an empty text `""` for a file that should not exist yet).
3. `DeleteWebAppFiles` for the paths that no longer exist locally.
4. If the call is refused with *File {0} was changed by someone else since you last read it, nothing was saved*, someone changed that file in between: go back to step 1 and merge.

The first push of a new app passes `createIfMissing: true` and must include the entry file. After a push, the next page load gets the new files; there is nothing to restart. The tools refuse what the REST operations refuse: see the [rules](#With-REST) below.

To change a widget: `GetHtmlWidget`, edit, `PutHtmlWidget`, then check the result with `<prefix>RunDashboardWidget`. A new widget is created as a **DashBoard Widget** record first.

### With REST

The same operations for an author without the MCP tools, a script or a CI job. Every operation is one call:

```http
POST /erp/rest/v1/webapps/{operation}
Content-Type: application/json
```

**Authentication** is the REST API's, in one of its two forms: an `X-API-Key` header ([API Key Authentication](/integration/nama-erp-api#1-API-Key-Authentication-Recommended); the key belongs in the build machine's secrets, never in a page), or the session cookie of a logged-in user and no key ([Session-based Authentication](/integration/nama-erp-api#2-Session-based-Authentication)).

| `{operation}` | Request body | Answer |
|---|---|---|
| `listApps` | `{}` | `{"apps": [{"code", "name1", "name2", "entryFile", "fileCount"}]}`: the saved apps you may view |
| `listFiles` | `{"app"}` | `{"app", "files": [{"path", "contentType", "size", "sha256", "binary"}]}` |
| `getFile` | `{"app", "path"}` | `{"path", "contentType", "size", "sha256"}` plus `"text"` or, for a binary file, `"base64"` |
| `putFiles` | `{"app", "files": [{"path", "text" or "base64", "expectedSha256"}], "createIfMissing", "name1", "name2"}` | `{"files": [{"path", "size", "sha256"}]}`: the files written. Files not named stay as they are |
| `editFile` | `{"app", "path", "oldText", "newText", "expectedSha256"}` | `{"path", "size", "sha256"}`. `oldText` must occur exactly once in the stored text file |
| `deleteFiles` | `{"app", "paths": [...]}` | `{"deleted": [...]}`; a path that does not exist is skipped |
| `uploadZip` | `{"app", "zipBase64", "createIfMissing", "name1", "name2"}` | `{"files": [...]}` as `listFiles`; replaces **all** files with the content of the zip |
| `downloadZip` | `{"app"}` | `{"fileName", "zipBase64"}` |

A complete push of two files to a new app. `push.json`:

```json
{
  "app": "SALES",
  "createIfMissing": true,
  "name1": "لوحة المبيعات",
  "name2": "Sales board",
  "files": [
    {"path": "index.html", "text": "<!DOCTYPE html>\n<html>...</html>\n", "expectedSha256": ""},
    {"path": "img/logo.png", "base64": "iVBORw0KGgoAAAANSUhEUg..."}
  ]
}
```

```bash
curl -s -X POST "https://your-server/erp/rest/v1/webapps/putFiles" \
  -H "X-API-Key: $NAMA_API_KEY" -H "Content-Type: application/json" \
  --data-binary @push.json
```

The answer, with status 200:

```json
{
  "files": [
    {"path": "index.html", "size": 1240, "sha256": "5f0c1d6b9a3e47c28d1f0b6a7e9c4d3528a1b6c7d8e9f0a1b2c3d4e5f6a7b8c9"},
    {"path": "img/logo.png", "size": 5312, "sha256": "c3a1f0e9d8b7a6f5e4d3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1"}
  ]
}
```

A refused call answers with the REST API's [failure object](/integration/nama-erp-api#Error-Response-Format) and nothing is changed:

| Status | When |
|---|---|
| 400 | The request is not valid: see the rules below |
| 401 | Not logged in, or the API key is refused |
| 403 | The user's rights on the **Web App** entity do not cover the operation |
| 404 | No app has that code (and `createIfMissing` is not `true`), or `getFile` or `editFile` names a file the app does not have |
| 405, 415 | The method is not `POST`; the content type is not `application/json` |

**Rules**

- **`sha256`** is the SHA-256 of the file's bytes in lower-case hex; for a text file, of the UTF-8 bytes of the `text` sent. It equals the SHA-256 of your local file.
- **`expectedSha256`** is optional on each file. Given, the file is written only if its stored fingerprint equals it; `""` means "this file must not exist yet". One file that does not match refuses the whole call: nothing is saved.
- **A new app** needs `createIfMissing: true`, and its first push must include the entry file (`index.html`). `name1` is the Arabic name and `name2` the English one; both are used only when the call creates the app. `name1` defaults to the code, `name2` to `name1`.
- **Content.** Each file has exactly one of `text` and `base64`. `putFiles` refuses an empty file; `uploadZip` leaves empty files out and lists them in `skippedEmptyFiles`.
- **Letter case.** A path that differs from a stored path only in letter case replaces that file and renames it to the new spelling: the old address then answers 404.
- **The entry file** cannot be deleted.
- **A zip** may hold at most 300 MB when extracted, and one path in it that is not valid refuses the whole upload.
- A Web App that an approval definition covers refuses every operation that changes it.

### The other fields, the menu entry and widgets with REST

Everything else is an ordinary record save of the [REST API](/integration/nama-erp-api): `POST /erp/rest/v1/<EntityType>/save` with the body `{"<EntityType>": [{...}]}`, the same authentication, and only the fields you mean to set. Value forms are in [The two record formats](#The-two-record-formats). For any other field id or option value, read an existing record (`GET /erp/rest/v1/<EntityType>/findByIdOrCode?idOrCode=<code>`), or ask the API browser or the MCP tools `<prefix>DescribeFields` and `<prefix>GetEnumValues` ([Nama ERP MCP Server](/modules/ai/ai-mcp-server)).

**The Web App record.** `entryFile`, `spaFallback` (**Route Unknown Paths To The Entry File**), `fullScreen`, `contentSecurityPolicy`, and the access grid `accessControl`. The lines sent replace the whole grid; the files are not touched:

```json
{"WebApp": [{"code": "SALES", "accessControl": [
  {"applicableFor": {"entityType": "SecurityProfile", "code": "SALES-TEAM"}, "allowDisallow": "Allow"},
  {"applicableFor": {"entityType": "User", "code": "admin"}, "allowDisallow": "Allow"}
]}]}
```

- `applicableFor` is an object; its `entityType` is `User`, `SecurityProfile` or `MasterGroup` (a user group). Written as a text (`"User$#admin"`) it is not read, the line has no **Applicable For**, and the save is refused.
- `allowDisallow` is `Allow` or `Prevent`.
- To read the grid, name its columns: `responseFields=code,accessControl.applicableFor,accessControl.allowDisallow`. Naming only the grid (`responseFields=accessControl`) answers internal objects.

**A menu entry.** One item of a **Menu Definition**, sent with the header `addToCurrentLines: true` so that the menu's other items stay:

```json
{"MenuDefinition": [{"code": "01", "items": [
  {"code": "SalesBoard", "groupCode": "SubDashBoards", "name1": "لوحة المبيعات", "name2": "Sales board",
   "target": {"type": "WebApp", "targetRecord": {"entityType": "WebApp", "code": "SALES"}, "link": "board.html?station=SAND"}}
]}]}
```

`code` is the item's own code, unique in the menu; `groupCode` is the code of an existing group of that menu (a line of its `groups`); `link` is optional (see [Opening a Web App](#Widget-or-Web-App)). The user sees the entry at the next login.

- An item sent with `addToCurrentLines: true` is always a new item: with the `code` of an item the menu already has, the save is refused (*Repeated code*).
- To change or remove one item, save **without** that header and send the whole `items` grid by id, as in [Lines of a saved record](#namarecords): read `responseFields=code,items.id,items.code`, send `{"id": "..."}` alone for each item that stays, the id with the changed fields for the item to change, and leave out the item to remove. The menu's groups are not touched.

**An HTML widget.** A **DashBoard Widget** record of type `HTML`:

```json
{"DashBoardWidget": [{"code": "SALES-BOARD", "name1": "لوحة المبيعات", "name2": "Sales board", "type": "HTML",
  "dataSource": "select 1 x",
  "htmlArabic": "<useCSSFriendlyBrackets/>...", "htmlEnglish": "<useCSSFriendlyBrackets/>...",
  "params": [{"parameterName": "HTMLOpenInIFrame", "parameter": "false"}]}]}
```

- `dataSource` (the query) is required, also when the template uses no column.
- To change an existing widget send its `code` and only `htmlArabic`, `htmlEnglish` or `dataSource`. Leave `params` out: sending it replaces every line of the Parameters grid.
- A **Card Menu** widget is `"type": "CardMenu"` with `cardMenus`: lines of `{name1, name2, color, target}`, where `target` is written as in a menu entry (`{"type": "NewRecord", "targetEntity": "Customer"}`, `{"type": "WebApp", "targetRecord": {...}, "link": "..."}`).
- A widget's inputs are the lines of its `inputs`: `{"paramId": "date", "paramType": "Date", "defaultValue": "$today()", "required": true, "arTitle": "التاريخ", "enTitle": "Date"}`, and for a record `{"paramId": "user", "paramType": "Reference", "referencedEntityType": "User", "sourceProperty": "code", "arTitle": "المستخدم", "enTitle": "User"}`.
- A widget is placed on a **DashBoard** by a line of its `charts`: `{"element": "SALES-BOARD", "rowNumber": 1, "columnNumber": 1, "heightInRows": 4, "widthInColumns": 8}`.
- Other ids of a **DashBoard**: `hideDashboardToolbar` (**Hide Dashboard Toolbar**, `true` / `false`), and for a tabbed dashboard `"kind": "Tabbed"` with one line of `subDashboards` for each tab: `{"subDashboard": "SALES-APP", "arTitle": "المبيعات", "enTitle": "Sales"}`.
- A user's home dashboard is `settings.dashBoard` of the **User** record: `{"User": [{"code": "U-01", "settings": {"dashBoard": "SALES-APP"}}]}`.

## Security for administrators

**Who may open an app.** The **Security (Access Control)** grid on the Web App decides, and nothing else: there is no exemption for administrators, so an allow-list that leaves the administrator out shuts the administrator out too. Each line has **Applicable For** (a user, a security profile or a user group) and **Allow - Disallow** (**Allow** or **Prevent**). A line without **Applicable For** is refused when the app is saved, from the screen and through REST alike, so a grid cannot look like an allow-list while it lets everyone in.

- The first line matching the user decides, looked for in this order: the user's own line, then the line of the user's security profile, then the line of the user's group.
- When no line matches: an empty grid, or a grid of **Prevent** lines only, lets the user in. A grid with **at least one Allow line is an allow-list**: everyone without a matching line is shut out.
- The grid guards everything the app serves: its files, its info and every endpoint call. A user who may not open the app also does not see its menu entry.
- The grid is **per app**, not per page or endpoint: everyone who may open the app may request each of its pages and call each of its endpoints. When two audiences must not see the same data, either each endpoint checks the user itself (a SQL endpoint with the session parameters, a Groovy endpoint with `req.user()`), or the pages and endpoints are split into two apps, each with its own grid.

So to give an app to one role, one **Allow** line for that security profile is enough.

**Who may edit an app.** The normal security of the **Web App** entity on the user's security profile: view rights to list and read files, edit rights to change them, create rights to create an app. The MCP tools and the REST operations obey the same rights as the screen. A Web App that an approval definition covers cannot be changed through the tools or REST, only from its screen.

::: danger Edit rights on Web App mean running code on the server
Whoever can edit a Web App can add a SQL endpoint that reads any table, and a Groovy endpoint that does anything the server can do, under the account of whoever opens the app. Give edit rights on the **Web App** entity, and the Web App tools of an AI Tool Definition, only to people you would trust with the database itself.
:::

**SQL endpoints bypass entity and field security.** A SQL endpoint reads tables directly, so a user who may not open sales invoices still gets them from an endpoint that selects them. The access grid of the app is the boundary:

- put an **Allow** line on every app whose endpoints return data not everyone should see;
- filter every query by the session parameters (`loginBranchId`, `accessibleLegalEntityIds`, `loginUserId`, ...), which the page cannot fake;
- never return a column the app's audience should not see, even if the page does not show it: the answer is readable in the browser.

**A page that used a service account.** An old page that called Nama with an account written in it could do whatever that account could. Converted, it acts as the viewer, so the viewer's security profile needs what the page's calls use: the entity's rights for each entity read or saved with `nama.records`, and a line in **System Tables Access** for each system table. What a call answers when the right is missing:

| Call | Status | Message |
|---|---|---|
| `nama.records.find`, `list`, `remove` | 401, the same status as an ended session | *You do not have the authority [RecordView] on entity Customer* (`[ListView]` for `list`, `Delete` for `remove`) |
| `nama.records.save` | 400 | *You do not have the authority [CreateDraft] on entity Customer* |
| `nama.records.listSystemTable` | 403 | *You are not allowed to read the system table ItemDimensionsQty* |

So a 401 does not always mean that the user must log in again: read the message. `nama.lookups.itemPrice` and `itemPrices`, and an item or a customer set by code in a `nama.editor` record, need no rights on those entities.

**Credentials found in a page.** A user name, a password or an API key written in a widget's HTML or in a file of a Web App is readable by every user who can open it, and works from outside Nama with the rights of the account it belongs to. None is ever needed: the page runs in the viewer's session. If you find one, remove it and change the password and the key: deleting the widget does not make them secret again.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *This app is not available* — «هذا التطبيق غير متاح» | The app's page inside Nama: the code matches no saved app, or the access grid refuses the user | Check the code in the link, save the app, or add an **Allow** line |
| *You are not allowed to open the web app {0}* — «غير مسموح لك بفتح تطبيق الويب {0}» | The access grid refuses the user (status 403) | Change the grid |
| *Web app {0} was not found* — «تطبيق الويب {0} غير موجود» | No saved app has that code (status 404) | Check the code; a draft is not served |
| *You are not logged in* — «لم تقم بتسجيل الدخول» | The session ended (status 401) | Log in to Nama again |
| *nama.{0} needs the page to be opened inside Nama (from the Nama menu or a dashboard), not directly* (English only) | A page opened directly called a member that works inside Nama only | Test `nama.hosted`; see [Getting window.nama](#Getting-windownama) |
| *Answer the open Nama dialog first, then try again* — «أجب أولًا عن نافذة نما المفتوحة ثم أعد المحاولة» | A `nama.editor` call was made while a dialog of an earlier call was still open | Await each call before the next |
| *The record was not saved* — «لم يتم حفظ السجل» | The user declined a confirmation that `nama.editor.save` asked | Nothing: the record is as it was |
| *This field cannot be edited* — «لا يمكن تعديل هذا الحقل» | In the `errors` of `nama.editor.newRecord`: a default names a field the screen disables | Leave that field out of `defaults` |
| *The item price lookup takes {0} items in one call at most, and this call has {1}. Send the list in parts* — «الاستعلام عن أسعار الأصناف يقبل {0} صنفًا على الأكثر في الطلب الواحد، وهذا الطلب به {1}. أرسل القائمة على أجزاء» | `nama.lookups.itemPrices` was given more than 500 entries (status 400) | Send the list in parts of 500 at most |
| *Web app {0} has no server endpoint named {1}* — «تطبيق الويب {0} ليس به نقطة نهاية على الخادم باسم {1}» | Neither `server/<name>.sql` nor `server/<name>.groovy` exists, or the name has a character that is not allowed | Check the name and its letter case |
| *The SQL of web app endpoint {0} was rejected: {1}* — «تم رفض استعلام SQL في نقطة نهاية تطبيق الويب {0}: {1}» | The file is not one read-only `SELECT`, or the checker cannot read it (status 500) | Keep one `SELECT`; move writes to a Groovy endpoint; see the [limits](#SQL-endpoints) for what the checker cannot read |
| *Web app endpoint {0} was stopped because its query ran longer than {1} seconds. The limit is the field Max Seconds To Execute Dashboard Query in Global Config, or 60 seconds when that field is empty. Filter the query by parameters so that one call reads less* — «تم إيقاف نقطة نهاية تطبيق الويب {0} لأن استعلامها استغرق أكثر من {1} ثانية. الحد هو حقل أقصى مدة بالثواني لتنفيذ استعلام اللوحات في الإعدادات العامة، أو 60 ثانية إذا كان ذلك الحقل فارغًا. صفِّ الاستعلام بالمعاملات ليقرأ الاستدعاء الواحد بيانات أقل» | A SQL endpoint met its [time limit](#SQL-endpoints) (status 500) | Filter by parameters and read in parts, or raise the field |
| *Line {0} of the access control grid has no Applicable For. Choose a user, a security profile or a user group, or delete the line* — «السطر {0} في جدول الصلاحيات ليس فيه «مطبق على». اختر مستخدمًا أو ملف صلاحيات أو مجموعة مستخدمين، أو احذف السطر» | The Web App is being saved with an access line that names no one; through REST, `applicableFor` was sent as a text | Fill **Applicable For** (through REST: an object with `entityType`), or delete the line |
| *The SQL of web app endpoint {0} uses literal substitution (an exclamation mark after the opening brace), which is not allowed in web apps* — «استعلام SQL في نقطة نهاية تطبيق الويب {0} يستخدم الاستبدال النصي المباشر (علامة تعجب بعد قوس البداية)، وهو غير مسموح به في تطبيقات الويب» | The file contains `{!` | Write the placeholder as `{name}` or in an `x` form |
| *The list parameter {0} of web app endpoint {1} is empty; write its condition in the xIN form so that an empty list means no filter* — «معامل القائمة {0} في نقطة نهاية تطبيق الويب {1} فارغ، اكتب شرطه بصيغة xIN حتى تعني القائمة الفارغة عدم التصفية» | An empty array was sent for `col in ({name})` | Use `{xIN,col,name}` |
| *Parameter {0} of web app endpoint {1} is not allowed: names starting with login or currentReplicationSite are filled by the server* — «المعامل {0} غير مسموح به في نقطة نهاية تطبيق الويب {1}: الأسماء التي تبدأ بـ login أو currentReplicationSite يملؤها الخادم» | The body has a key with a reserved prefix | Rename the parameter |
| *Web app endpoint {0} could not be compiled: {1}* — «تعذر ترجمة كود نقطة نهاية تطبيق الويب {0}: {1}» | The Groovy file has an error | Fix the line the text names |
| *File {0} was changed by someone else since you last read it, nothing was saved. List the files again and reapply your change* — «الملف {0} تم تعديله بواسطة مستخدم آخر بعد آخر قراءة لك، ولم يتم حفظ أي شيء. اعرض قائمة الملفات مرة أخرى ثم أعد تطبيق تعديلك» | `expectedSha256` does not match the stored file | List the files again and merge |
| *The text to replace must occur exactly once in file {0}, it occurs {1} times* — «النص المراد استبداله يجب أن يظهر مرة واحدة فقط في الملف {0}، لكنه يظهر {1} مرة» | `oldText` of an edit is missing or repeated | Send a longer, unique piece of text |
| *File {0} is empty, a web app file must have content* — «الملف {0} فارغ، ملف تطبيق الويب يجب أن يكون له محتوى» | `putFiles` was sent a file with no content | Leave the file out, or give it content |
| *The entry file {0} is not among the files of the web app* — «ملف البداية {0} غير موجود ضمن ملفات تطبيق الويب» | The app is being saved without its entry file: a first push without it, or a delete of it | Include the entry file in the first push, or correct **Entry File** |
| *Web app {0} needs an approval before it is saved, its files can not be changed from here. Change it from its screen* — «تطبيق الويب {0} يحتاج إلى موافقة قبل حفظه، ولا يمكن تعديل ملفاته من هنا. قم بتعديله من شاشته» | An approval definition covers the Web App entity | Change the app from its screen |
