---
title: "Web App Examples"
description: "Six complete Web Apps for Nama ERP, run on a real server before publishing: a sales board, leave requests, phone orders, delivery confirmation with a signature, a counter sale and an invoice export, each with its pages and its SQL and Groovy endpoints."
entities: [WebApp]
---

# Web App Examples

Six complete Web Apps, each one small enough to read in a few minutes and each one written the way Nama expects. Copy the one closest to what you need into your own repository (Nama keeps no versions of an app) and change it. Every file is under [`/webapp-examples/`](#The-files) and was run against a Nama server, in English and in Arabic, before it was published.

::: warning Release 202612202115 or later
Every app on this page needs a server on release 202612202115 or later.
:::

How the pieces work is explained in [Custom Front-Ends: HTML Widgets and Web Apps](/integration/custom-front-ends-web-apps) (the page side) and [Nama Server API for Groovy](/integration/nama-server-api-for-groovy) (the server side). This page shows them together.

## Which tool for which job

| The app has to | Use | Not |
|---|---|---|
| Show figures or a list from many records | A [SQL endpoint](/integration/custom-front-ends-web-apps#SQL-endpoints) (`server/x.sql`) | `nama.records.list` over thousands of records, or a loop of `nama.find` |
| Show one record, or a short list, with its references | [`nama.records`](/integration/custom-front-ends-web-apps#namarecords) | A SQL join that copies Nama's logic |
| Let the user fill a document the way the screen does: prices, offers, taxes, the screen's own field logic | [`nama.editor`](/integration/custom-front-ends-web-apps#namaeditor) | Calculating totals in the page |
| Save something the user must not be able to change: their own employee, the server's price, several records at once | A [Groovy endpoint](/integration/custom-front-ends-web-apps#Groovy-endpoints) with [`nama`](/integration/nama-server-api-for-groovy) | `nama.records.save` from the page, whose values the user can change in the browser |
| Show a price while the user types | [`nama.lookups.itemPrices`](/integration/custom-front-ends-web-apps#namalookupsitemPrice) | An endpoint per keystroke |
| Call another company's service with a key | A Groovy endpoint; the key in a Java option of the server | The key in the page or in a file of the app |
| Send an email or a notification | `nama.email`, `nama.notify` in a Groovy endpoint | |

**Who may do what is the endpoint's job.** A SQL endpoint reads the tables as they are, and a Groovy endpoint is [not bound by the user's security](/integration/nama-server-api-for-groovy). Both examples that change data check that the record belongs to the user (`{loginEmployeeId}` in SQL, `nama.employee` in Groovy) and never take the employee from the page.

## The six apps

| App | Shows | Uses |
|---|---|---|
| [Sales board](#Sales-board) | Sales per branch, then the invoices of the branch the user clicks | Two SQL endpoints, the login's accessible branches |
| [My leave requests](#My-leave-requests) | An employee requests a leave, as a draft or for approval, and deletes a draft | SQL with `{loginEmployeeId}`, `nama.create`, `nama.save` with approvals, the 409 question |
| [Phone order](#Phone-order) | A sales order taken on the phone, for a known customer or a new one | One transaction for two records, `nama.price`, `nama.newLine` |
| [Delivery confirmation](#Delivery-confirmation) | A driver confirms delivered quantities with the customer's signature | `nama.edit`, an attachment from `nama.file`, `nama.notify` |
| [Counter sale](#Counter-sale) | Scan items, see the price, pay, print | `nama.lookups.itemPrices`, `nama.editor`, `nama.print` |
| [Invoice export](#Invoice-export) | Invoices of a period as CSV: download, email, or send to another service | One Groovy endpoint, `nama.email`, Jackson, `HttpClient` |

Each app is a folder of plain files: `index.html`, `css/app.css`, `js/app.js` and `server/`. They use no framework and no build step. Every text of a page is in `TEXTS` at the top of its `app.js`, in English and Arabic, and the page takes the user's language and direction from `nama.baseLang` and `nama.dir`.

### Before you use one

Change these to your own codes; the examples use codes of the database they were tested on:

| App | Codes |
|---|---|
| My leave requests | Book and term of the leave request: `LVD` (`request.groovy`) |
| Phone order | Book and term of the sales order: `SOR`; group that numbers new customers: `CUS` (`place.groovy`) |
| Counter sale | Book `SINV` and term `CSI` of the sales invoice, the walk-in customer `CASH`, the payment method `CASH` (`app.js`) |
| Delivery confirmation | `date1` of the delivery document holds the day of the confirmation; use a field that is free in your installation |
| Invoice export | The address of the outside service (`invoices.groovy`) and the Java option `accountant.key` |

Then deploy the folder as in [Deploying](/integration/custom-front-ends-web-apps#Deploying), and add a menu entry to open it.

## Sales board

`by-branch.sql` totals the invoices of a period per branch; clicking a branch calls `invoices.sql` with its code. Both filter by company and by branch with `({branchNotUsedInSecurity} = 1 or {xIN,i.branch_id,accessibleBranchIds})`, so a user sees the same invoices that Nama's own list shows them.

<<< @/public/webapp-examples/sales-board/server/by-branch.sql{sql}

<<< @/public/webapp-examples/sales-board/server/invoices.sql{sql}

`{x=,b.code,branchCode}` drops the condition when the page sends no `branchCode`. In the page:

<<< @/public/webapp-examples/sales-board/js/app.js{js}

## My leave requests

The list comes from SQL with `{loginEmployeeId}`, which the server fills: a page cannot ask for the leaves of somebody else. The request is saved by a Groovy endpoint that takes the employee from the login, not from the page.

<<< @/public/webapp-examples/my-leaves/server/mine.sql{sql}

<<< @/public/webapp-examples/my-leaves/server/request.groovy{groovy}

- When an [approval definition](/platform/approvals/approvals-system) covers leave requests, `nama.save` starts the approval and answers `waitingForApproval: true`; the page says "waits for approval" instead of "saved".
- A validation that asks a question answers **409**. `callWithConfirmation` in `app.js` asks the user and calls again with `confirmed: true`, which `request.groovy` passes to `nama.save`.
- The status is shown with Nama's own labels from `nama.lookups.optionLabels('VacationDocument', 'documentFileStatus')`.

<<< @/public/webapp-examples/my-leaves/server/remove.groovy{groovy}

<<< @/public/webapp-examples/my-leaves/js/app.js{js}

## Phone order

The caller's mobile number finds the customer. When there is none, the order creates the customer too, in the same call: if the order is refused, the new customer is not saved either.

<<< @/public/webapp-examples/phone-order/server/place.groovy{groovy}

- The page shows prices with `nama.lookups.itemPrices`, but the endpoint prices every line again with `nama.price`: a price sent by the page is never used.
- A new line gets nothing from its item: the endpoint sets the unit (`item.primaryUOM.baseUnit`), the price and the discounts, and adds the line to `order.details` itself.
- The new customer has no code: it takes the next number of its group.

<<< @/public/webapp-examples/phone-order/server/customer-by-mobile.sql{sql}

<<< @/public/webapp-examples/phone-order/js/app.js{js}

## Delivery confirmation

A driver sees the deliveries given to them, enters what was delivered and lets the customer sign on the screen. The signature is saved as the document's attachment and the salesman is notified.

<<< @/public/webapp-examples/delivery-confirmation/server/mine.sql{sql}

The lines travel inside one column with `FOR JSON`, which writes a binary id in base64: `convert(varchar(32), l.id, 2)` sends it as the hex text that the rest of the app uses.

<<< @/public/webapp-examples/delivery-confirmation/server/confirm.groovy{groovy}

- `nama.find` first, `nama.edit` only when the delivery will be saved: a record opened with `nama.edit` and not saved stops the call.
- Pressed twice, or sent again after a lost connection, the second call answers `alreadyConfirmed: true` and changes nothing.

<<< @/public/webapp-examples/delivery-confirmation/js/app.js{js}

## Counter sale

Every scan prices the whole basket in one `nama.lookups.itemPrices` call. Paying builds the invoice with `nama.editor`, so its prices, offers, taxes and totals are those the sales invoice screen gives, then prints it.

<<< @/public/webapp-examples/counter-sale/server/item.sql{sql}

<<< @/public/webapp-examples/counter-sale/js/app.js{js}

The editor sends one call per field, so paying takes a few seconds; the page keeps `nama.ui.busy` on meanwhile. The invoice takes the book's dimensions: a book of another branch than the user's login is refused with *... is not accessible from this context*.

## Invoice export

One Groovy endpoint does three jobs, chosen by `action`: download the invoices of a period as CSV, email the CSV to the user, or send them to an accountant's service.

<<< @/public/webapp-examples/invoice-export/server/invoices.groovy{groovy}

- The query chooses the invoices with parameters, then `nama.find` gives each one with every field and reference.
- The CSV starts with the byte order mark, which makes Excel read Arabic correctly, and a text that starts with `=`, `+`, `-` or `@` gets a `'` in front, because a spreadsheet would run it as a formula.
- The service's key is a Java option of the server, so it is in no file of the app. Every request has a timeout: the call keeps a database transaction open while it waits.
- JSON is written with Jackson; `groovy.json` is not installed with Nama.

<<< @/public/webapp-examples/invoice-export/js/app.js{js}

## The files

| App | Files |
|---|---|
| Sales board | [index.html](/webapp-examples/sales-board/index.html), [app.js](/webapp-examples/sales-board/js/app.js), [app.css](/webapp-examples/sales-board/css/app.css), [by-branch.sql](/webapp-examples/sales-board/server/by-branch.sql), [invoices.sql](/webapp-examples/sales-board/server/invoices.sql) |
| My leave requests | [index.html](/webapp-examples/my-leaves/index.html), [app.js](/webapp-examples/my-leaves/js/app.js), [app.css](/webapp-examples/my-leaves/css/app.css), [types.sql](/webapp-examples/my-leaves/server/types.sql), [mine.sql](/webapp-examples/my-leaves/server/mine.sql), [request.groovy](/webapp-examples/my-leaves/server/request.groovy), [remove.groovy](/webapp-examples/my-leaves/server/remove.groovy) |
| Phone order | [index.html](/webapp-examples/phone-order/index.html), [app.js](/webapp-examples/phone-order/js/app.js), [app.css](/webapp-examples/phone-order/css/app.css), [customer-by-mobile.sql](/webapp-examples/phone-order/server/customer-by-mobile.sql), [place.groovy](/webapp-examples/phone-order/server/place.groovy) |
| Delivery confirmation | [index.html](/webapp-examples/delivery-confirmation/index.html), [app.js](/webapp-examples/delivery-confirmation/js/app.js), [app.css](/webapp-examples/delivery-confirmation/css/app.css), [mine.sql](/webapp-examples/delivery-confirmation/server/mine.sql), [confirm.groovy](/webapp-examples/delivery-confirmation/server/confirm.groovy) |
| Counter sale | [index.html](/webapp-examples/counter-sale/index.html), [app.js](/webapp-examples/counter-sale/js/app.js), [app.css](/webapp-examples/counter-sale/css/app.css), [item.sql](/webapp-examples/counter-sale/server/item.sql) |
| Invoice export | [index.html](/webapp-examples/invoice-export/index.html), [app.js](/webapp-examples/invoice-export/js/app.js), [app.css](/webapp-examples/invoice-export/css/app.css), [invoices.groovy](/webapp-examples/invoice-export/server/invoices.groovy) |

In a local copy of the docs the same files are under `docs/public/webapp-examples/`.
