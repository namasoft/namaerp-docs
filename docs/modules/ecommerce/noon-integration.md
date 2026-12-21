---
entities: [MAGMagentoSite]
menu: e-Commerce Integration → Master Files → Magento Site
description: "Connecting a noon partner account to Nama ERP on a Magento Site with Site Type noon: the key id, private key, project code and contract codes, how noon's invoices and credit notes report becomes sales documents and sales returns, the import action, and the messages you may see."
---
# noon Integration

A Magento Site with **Site Type** = **noon** reads noon's **Invoices and credit notes** report through noon's partner API and turns it into Nama documents: one sales document per noon order and one sales return per noon credit note. The settings shared by every platform are on the [e-commerce integration guide](/modules/ecommerce/ecommerce-integration-guide); this page covers only what differs on noon.

## What moves

| Direction | What | Source in noon |
|---|---|---|
| noon → Nama | Orders, as the document in **Order Info** (or a matching row of **Generate Document Based On Order Criteria Lines**) | Invoice rows of the report, one document per **Source Doc Nr** (the noon order number) |
| noon → Nama | Returns, as the document in **Return Info**, made from the order's document | Credit note rows of the report, one return per **Credit Note Nr** |
| Nama → noon | Nothing | — |

Nama sends no stock, prices, items or order statuses to noon. On a noon site leave **Qty Update Configuration** and **Item Update Configuration** empty, keep **Send Items To Magento** unticked, and do not pick the noon site on a **Magento Price Updater Doc**.

noon orders are never read one at a time: every read downloads the report for a date range.

## Connecting the site

noon gives the partner a credentials JSON with a key id, a private key and a project code. Fill them in as follows.

| Field (field id) | Tab | What to put there |
|---|---|---|
| **Site Type** (`siteType`) | Main | **noon** |
| **User Name (Consumer Key)** (`username`) | Main | The key id from the credentials JSON. |
| **Merchant Id** (`merchantId`) | Main | The project code from the credentials JSON. |
| **Noon Private Key** (`noonPrivateKey`) | noon | The whole `private_key` value from the credentials JSON, including the `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----` lines. A value pasted with its JSON quotes and `\n` escapes is accepted. The key must be PKCS#8; a key that starts with `-----BEGIN RSA PRIVATE KEY-----` (PKCS#1) is refused, convert it with `openssl pkcs8 -topk8 -nocrypt -in key.pem -out key-pkcs8.pem`. |
| **Noon Contract Codes** (`noonContractCodes`) | noon | The codes in the **Contract** column of noon's transactions report. Separate several codes with commas, semicolons or spaces. Required: the report is asked for these contracts only. |
| **URL** (`url`) | Main | Leave empty. Nama then uses noon's gateway, `https://noon-api-gateway.noon.partners`. |
| **Hours To Cache Access Token** (`hoursToCacheToken`) | Main | How many hours Nama reuses one noon login before logging in again. 3 when empty or zero. |
| **Read Orders From Date** (`readOrdersFromDate`) | Main | The earliest date to read. Fill it before the first read (see [Reading the report](#Reading-the-report)). |

**Password (Consumer Secret)** is not used on noon sites.

## Order settings that differ on noon

- **Customer.** The report has no customer name, phone, e-mail or address. Leave **Create Customer If Not Found** unticked: with it ticked every order fails with *Could not create customer because the code is null or empty*. Set the customer the documents should carry, for example one customer for all noon sales, with **Header Fields Map** in **Order Info** and **Return Info** (or in the generation rows). See [Field maps](/modules/ecommerce/ecommerce-integration-guide#Field-maps).
- **Statuses.** noon orders have no status. **Only Transfer Orders With Status Equal to One of The Following** and **Read Orders As Sales Return If Status Like One Of The Following** are not used; leave them empty.
- **Price Type.** Each line's unit price is the report's **Price Excluding VAT**, so set **Price Type** = **Price Exclude Tax**. Tax is calculated by the term as on every site. Lines carry no discount, and orders no shipping or cash-on-delivery charges.
- **Payment.** Each order carries one payment: method `noon`, amount = the order's total including VAT, transaction id = the noon **Invoice Nr**. With **Payment Method Calculate Type** = **From Payment Grid**, a **Payment Methods** row whose **Payment Method Type** is `noon` picks it up. See [Payments](/modules/ecommerce/ecommerce-integration-guide#Payments).
- **Date Pattern.** Leave empty. The document date is the report's **Document Date**.
- **Returns.** A credit note is always made from the document Nama created for its order. **Create Invoice For Returns If Invoice Not Found** does not apply: a credit note whose order is not in Nama is skipped with *No sales order found for the return of order {0}; the return was skipped.*

## How the report becomes documents

1. Nama asks noon to build the **Invoices and credit notes** export for the site's contract codes and the date range (dates only, `yyyy-MM-dd`), checks every 5 seconds until noon gives a download link (at most 60 checks), and downloads it. A gzip file or a zip of several CSV parts is unpacked; an Excel file is refused.
2. The file must have the columns **Document Type**, **Document Date**, **Invoice Nr**, **Credit Note Nr**, **Source Doc Nr**, **SKU**, **Partner SKU**, **Price Excluding VAT (Document Currency)** and **Price Including VAT (Document Currency)**. **Description** is optional and becomes the line name.
3. Rows whose **Document Type** is `Creditnote` are credit notes; every other row is an invoice row.
4. **Orders.** Invoice rows are grouped by **Source Doc Nr**; each group is one order, and the document keeps **Source Doc Nr** as the shop order number, which is how later reads recognise it.
5. **Lines.** noon writes one row per unit. Rows of one order with the same **Partner SKU**, **SKU** and **Price Including VAT** become one line whose quantity is the number of rows. The item is found from **Partner SKU** (from **SKU** when Partner SKU is empty) by the usual rules in [Linking items to the shop](/modules/ecommerce/ecommerce-integration-guide#Linking-items-to-the-shop).
6. **Returns.** Credit note rows are grouped by **Credit Note Nr**; each group is one return, which keeps the **Credit Note Nr**, so several credit notes of one order give several returns. The return's lines are copied from the order's document and kept only for the credit note's items, with the credited quantities; the totals are recalculated.

## Reading the report

| How | Reads | From | To |
|---|---|---|---|
| **Read Sales**, or a Task Schedule with **Task Type** = **Read Magento Orders** | Orders only | **Orders Updated Until**; when empty, **Read Orders From Date** or 30 days ago, whichever is later | Now |
| **Read Sales From Date** | Orders only | The **From Date** you enter | Now |
| **Read Returns**, or a Task Schedule with **Task Type** = **Read Magento Returns** | Credit notes only | **Read Orders From Date** or 30 days ago, whichever is later | Now |
| The import action below | Orders, then credit notes, from one download | Its parameters | Its parameters |

An order already in Nama is not created twice; whether it is updated follows the site's rules in [Which document is created](/modules/ecommerce/ecommerce-integration-guide#Which-document-is-created). A credit note already imported is skipped.

Failed orders and returns are listed in **Log List** on the site's **Statistics** tab. **Reread Selected Orders** and the document action **Re Read Order From Ecommerce Site** do not work on noon sites (*noon orders are read in bulk from the invoices and credit notes export, not one by one*): fix the cause, then read the same period again.

### The import action

To read orders and credit notes together, on a schedule or for a chosen period, create a Task Schedule with **Task Type** = [Action](/platform/automation-and-rules/scheduled-tasks#Action) and **Class Name** = `com.namasoft.modules.magento.utils.EANoonImportInvoicesReport`. It downloads the report once, imports its orders and then its credit notes, so a credit note finds an order read in the same run.

| Parameter | Meaning |
|---|---|
| 1 — Noon Site Code | Required. The code of the noon site. |
| 2 — Read the last N days | A whole number: read from N days before now. Empty: use parameter 3. |
| 3 — From Date (`yyyy-MM-dd`) | Used only when parameter 2 is empty. Parameters 2 and 3 cannot both be filled. When both are empty, the site's **Read Orders From Date** or 30 days ago, whichever is later. |
| 4 — To Date (`yyyy-MM-dd`) | Empty: now. |
| 5 — Do not update existing orders | `true`: orders already in Nama, drafts included, are skipped with the warning *Order {0} was imported before in {1}, skipped*. Empty or `false`: they follow the site's update rules. |

## Messages you may see

Most of these messages have no Arabic translation and appear in English on Arabic screens too; where one exists it follows the English text. *noon: …* messages carry noon's own error text.

| Message | Why | What to do |
|---|---|---|
| *Noon site {0} has no {1}, take it from the credentials json noon gave you* | {1} names the empty field: the user name (key id), the noon private key, or the merchant id (project code). | Fill the field from the credentials JSON. |
| *Noon site {0} has no noon contract codes, copy them from the Contract column of the noon transactions report* | **Noon Contract Codes** is empty. | Fill it. |
| *The noon private key is in PKCS#1 format, convert it to PKCS#8 with: openssl pkcs8 -topk8 -nocrypt -in key.pem -out key-pkcs8.pem* | The key is PKCS#1. | Convert it and paste the result. |
| *The noon private key is not readable base64 ({0}). Paste the whole private_key value from the credentials json noon gave you, including the BEGIN and END lines* | The key was pasted incompletely or with extra text. | Paste the whole `private_key` value again. |
| *Could not sign the noon login token: {0}* | The text in **Noon Private Key** is not a usable RSA private key. | Paste the whole `private_key` value again. |
| *Noon login returned no session cookies for site {0}* | noon accepted the request but opened no session. | Check the key id, private key and project code. |
| *noon export {0} ended with status {1}* | noon could not build the report. | Read again later. |
| *noon export {0} was not ready after {1} checks, its last status was {2}* | noon did not finish the report within the checks. | Read again later, or read a shorter period. |
| *noon did not return an export code for {0}: {1}* | noon refused to start the report. | Check **Noon Contract Codes**, then read again. |
| *The noon export is not a CSV file (it may be an Excel file), so it cannot be read* | The downloaded file is not CSV. | Contact noon about the export format. |
| *The file is not the noon invoices and credit notes report, it has no column {0}* | A required column is missing. | Contact noon; the columns are listed in [How the report becomes documents](#How-the-report-becomes-documents). |
| *No sales order found for the return of order {0}; the return was skipped.* | The credit note's order is not in Nama. | Read the order's period first, then read the returns again. |
| *Could not create customer because the code is null or empty* | **Create Customer If Not Found** is ticked. | Untick it and set the customer with **Header Fields Map**. |
| *noon orders are read in bulk from the invoices and credit notes export, not one by one* | An order was reread on its own. | Read the period again. |
| *There is no ecommerce site with code {0}* / *Site {0} is not a noon site* | Parameter 1 of the import action is wrong. | Enter the code of a noon site. |
| *Parameter {0} and parameter {1} can not both be filled, use only one of them* — «لا يمكن تعبئة المدخل {0} والمدخل {1} معا، استخدم أحدهما فقط» | Parameters 2 and 3 of the import action are both filled. | Clear one of them. |
| *Order {0} was imported before in {1}, skipped* — «الطلب {0} تم استيراده من قبل في {1}، تم تخطيه» | Warning: parameter 5 is `true` and the order is already in Nama. | Nothing; clear parameter 5 to update such orders. |
| *Another orders import is already running for site {0}* / *Another returns import is already running for site {0}* | Another read of the same site is running. | Wait for it to finish. |
