---
entities: [PurgeConfig, PurgeBatch]
menu: Administration → Purge Documents → Purge Configuration
description: "The Purge Configuration screen of Nama ERP: the cut-off period, the archive options, the roll-up books and terms, the two document grids and the purge behaviour of each document type, its actions and its statuses."
---

# The Purge Configuration Screen

A **Purge Configuration** record describes one purge: how far back it goes, what it copies to the archive, how each document type is treated, and which books and terms the roll-up documents use. You create one record per cut-off. Once its purge has started, the record becomes the permanent proof of how far the database was purged, so it can no longer be edited or deleted.

Open it from **Administration → Purge Documents → Purge Configuration**. The same menu group lists the roll-up documents, **Purge Journal** and **Purge Stock Receipt**.

## The actions

| Action | What it does |
|---|---|
| **Run Purge** | With **Dry Run (preview only)** ticked, writes a preview of what would be deleted into **Last Run Log** and changes nothing. With it cleared, starts the real purge after a single confirmation. Prefer the Purge Monitor for the real run; see the warning below. |
| **Populate Purge Grids** | Fills the two document grids with a suggestion for every document type that has documents in the range. Nothing is saved until you save the record. |
| **Create Missing Indexes** | Creates the indexes the purge needs and drops the old foreign keys that slow it down. Needs the admin user signed in through the Namasoft CRM. See [Indexes and old foreign keys](/admin/data-purge/data-purge-preparation#9-Indexes-and-old-foreign-keys). |
| **Purge Monitor** | Opens the [Purge Monitor](/admin/data-purge/purge-preflight-and-dry-run) on this configuration. |

::: warning Run the real purge from the Purge Monitor
**Run Purge** on this screen starts the real purge as soon as **Dry Run (preview only)** is cleared, after only the generic question *Are you sure you want to continue?*. The Purge Monitor's **Run purge** asks for more: a dry run since the server started, a pre-flight that did not refuse, a tick that a backup was taken, and the configuration's code typed in full. Keep **Dry Run (preview only)** ticked while you prepare, and clear it only right before you run from the monitor.
:::

## The header

| Field | What it means |
|---|---|
| **Up To Period** | The cut-off. Only fiscal periods of type **Purge Period** can be chosen. Every committed document and transaction dated on or before its end date is purged. It must end before today, it must be later than the cut-off of every purge that has already started, and no other configuration may use the same period. |
| **Dry Run (preview only)** | Ticked by default. While ticked, the configuration can only be previewed: **Run Purge** writes a preview, and the monitor refuses **Run purge**. Clear it and save to run for real. |
| **Min Records To Suggest Delete** | Used only by **Populate Purge Grids**: a document type that can not be archived is suggested for deletion only when it has at least this many documents in the range. Default 10,000. Smaller types are left out of the grids, so they are marked as purged. |
| **Copy Purged Cost Records To Archive DB** | Copy the cost transactions (average or FIFO) to the archive database before deleting them. |
| **Copy Purged Quantity Records To Archive DB** | Same for the quantity, serial and reservation transactions. |
| **Copy Purged Accounting Records To Archive DB** | Same for the ledger transactions and dimension balances. |
| **Copy Purged Stock Ages To Archive DB** | Same for the stock ages rows and their matchings. |
| **Copy Purged Debt Ages To Archive DB** | Same for the debt lines and their matchings. |
| **Delete Actions History** | Delete the actions history up to the end of the cut-off day. |
| **Delete Version History** | Delete the saved earlier versions of records up to the end of the cut-off day. |
| **Purge Status** | Where the purge stands (see [Statuses](#Statuses)). Read-only. |
| **Total Batches**, **Executed Batches**, **Failed Batches** | The size and progress of the run, counted in batches (one per document type, one per module, and the clean-up). Read-only. |
| **Last Run Log** | The latest preview, the reason of the latest failure, or, once finished, the audit of the run: cut-off, who started it, and the rows processed per batch with the behaviour each document type was purged with. |
| **Journal Entries Book**, **Journal Entries Term** | Book and term of the **Purge Journal** documents. Both must be system records for the type Purge Journal. The term is required when there is a balance to roll up, and it carries the **Purge Roll-up Clearing Account**. |
| **Stock Receipt Book**, **Stock Receipt Term** | Book and term of the **Purge Stock Receipt** documents. Both are required and must be system records for the type Purge Stock Receipt. |

All copy options and both history options are ticked by default.

## The document grids

Every document type that has committed documents in the range is processed, whether you list it or not. The two grids tell the purge what to do with each one.

### Purged Documents

The first grid, **Purged Documents**, is for the ten document types that can be archived:

| Document type | Arabic name |
|---|---|
| Sales Invoice | فاتورة مبيعات |
| Sales Return | مردودات مبيعات |
| Purchase Invoice | فاتورة مشتريات |
| Purchase Return | مردودات مشتريات |
| Stock Issue | صرف مخزني |
| Stock Receipt | توريد مخزني |
| POS Sales Invoice | فاتورة مبيعات نقاط البيع |
| POS Sales Return | مردود نقاط البيع |
| Car Sales Invoice | فاتورة مبيعات سيارة |
| Car Sales Return | مردود مبيعات سيارة |

Each line has a **Document Type**, a **Purge Behavior** (required) and a read-only **Records Count**.

### The grid of documents to delete

The second grid is for every other document type you want deleted (the product's messages call it the *documents to delete* grid). Each line has a **Document Type**, **Delete Documents** and a read-only **Records Count**. A type that can be archived is refused here; put it in **Purged Documents** instead.

### The three behaviours

| Behaviour | Name on this screen | Name on the Purge Monitor | What happens to a committed document dated in the range |
|---|---|---|---|
| Archive and delete | *Delete And Copy To Archive DB* | *Copy to the archive and delete* — «نسخ إلى الأرشيف ثم حذف» | Copied to the archive database (header and lines), then deleted from the main database together with its attachments, approval cases and system rows. |
| Delete only | *Delete Only*, or a line in the second grid with **Delete Documents** ticked | *Delete only* — «حذف فقط» | Deleted the same way, without a copy. |
| Mark as purged | *Mark Purged*, or a type in neither grid, or a second-grid line with **Delete Documents** cleared | *Mark purged* — «تعليم كمحذوف» | Stays in the main database, flagged as purged: readable, never editable again. Its aliases, numbering rows and system entries are removed (the highest number of each book is kept, and attachments stay). |

In every case the document's ledger, stock, cost and debt transactions in the range are deleted and restated by the roll-up documents; the behaviour decides only what happens to the document record itself.

How to choose:

- **Archive** the high-volume documents the customer may one day want to look up (sales invoices, stock issues).
- **Delete** high-volume documents nobody will look up again (delivery documents, sales orders, transfer requests).
- **Mark** the rest: thousands of small types with a few documents each cost nothing to keep, and marking is the only behaviour that destroys nothing.

### Populate Purge Grids

**Populate Purge Grids** saves you building the grids by hand:

- every archivable type with documents in the range is added to **Purged Documents** with *Delete And Copy To Archive DB*;
- every other type with at least **Min Records To Suggest Delete** documents is added to the second grid with **Delete Documents** ticked;
- lines you already had are kept as they are; only their **Records Count** is refreshed.

Review the suggestion with the customer, change behaviours where needed, then save. The record counts come from a quick count that includes drafts, so they can be a little higher than what the purge will actually process.

If both grids are left empty while archivable documents exist in the range, the purge refuses to start: an untouched configuration would only mark everything, which is never what was meant.

## The Purge Batches list

Below the grids, the collapsible **Purge Batches** list shows the batches of a started purge: one plan batch, one batch per document type, one per module (inventory, then ledger) and four clean-up batches, each with its status, attempts, processed rows and last error. The batches of a finished purge are removed; their summary stays in **Last Run Log**. The [Purge Monitor](/admin/data-purge/running-a-data-purge) shows the same batches with much more detail.

## Statuses

| Status (monitor label) | Meaning |
|---|---|
| **Initial** — «مبدئي» | Not started. The record can be edited, previewed and deleted. |
| **Planning** — «تخطيط» | The run was accepted and the batches are being created. |
| **Purging** — «جاري الحذف» | Documents, then inventory, then ledger are being processed. |
| **Cleaning up** — «جاري التنظيف» | The history tables are being emptied. |
| **Finished** — «منتهي» | Done. The range stays protected for good. |
| **Failed** — «فشل» | A batch failed five times and the purge is paused. It must be resumed; see [When a Purge Fails](/admin/data-purge/purge-failure-and-resume). |

From **Planning** onwards the record can no longer be edited or deleted, and a dry run is no longer possible.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Period {0} must be of type {1}* — «الفترة {0} يجب أن تكون من نوع {1}» | **Up To Period** is not a purge period. | Add a purge period to the fiscal year and choose it. |
| *The purge cut-off period {0} must end before today (its end date is {1}); purging up to the current or a future date would delete live data* — «فترة نهاية الحذف {0} يجب أن تنتهي قبل اليوم (تاريخ نهايتها {1})، لأن الحذف حتى التاريخ الحالي أو تاريخ مستقبلي سيحذف بيانات ما زالت مستخدمة» | The purge period ends today or later. | Choose an earlier year. |
| *The purge config {0} already purged up to {1}; purging backwards up to {2} would roll the same range up a second time and duplicate the opening balances - a purge can only move forward* — «ملف إعدادات الحذف {0} حذف بالفعل حتى {1}، والحذف بأثر رجعي حتى {2} سيعيد تجميع نفس المدى مرة ثانية ويكرر الأرصدة الافتتاحية - لا يمكن للحذف أن يتقدم إلا للأمام» | An earlier purge already reached a later or equal cut-off. | Choose a later cut-off. |
| *There is already another purge file {0} for the period {1}* — «يوجد بالفعل ملف حذف آخر {0} للفترة {1}» | Another configuration uses this period. | Use that configuration, or delete it while it is still Initial. |
| *Choose a purge behavior for the type {0}* — «اختر طريقة الحذف للنوع {0}» | A **Purged Documents** line has no behaviour. | Choose one. |
| *The type {0} does not support archiving* — «النوع {0} لا يدعم الأرشفة» | The type can not go in that grid. In the second grid the message means the type can not be deleted by the purge at all. | Remove the line; the type will be marked as purged. |
| *The type {0} supports archiving, please put it in the {1} grid* — «النوع {0} يدعم الأرشفة، يرجى وضعه في جدول {1}» | An archivable type was put in the second grid. | Move it to **Purged Documents** (choose *Delete Only* there if you do not want a copy). |
| *The type {0} is repeated twice at lines {1} and {2}* — «النوع {0} مكرر مرتين في السطرين {1} و {2}» | The same type appears twice in one grid. | Keep one line. |
| *The book {0} must be a system book* — «الدفتر {0} يجب أن يكون دفتر نظام» | The roll-up book is not marked **System**. | Mark it or choose another. |
| *The book {0} must be for the type {1}* — «الدفتر {0} يجب أن يكون للنوع {1}» | The book belongs to another document type. | Choose a book of Purge Journal / Purge Stock Receipt. |
| *The term {0} must be a system term* — «التوجيه {0} يجب أن يكون توجيه نظام» | The roll-up term is not marked **System**. | Mark it or choose another. |
| *The term {0} must be for the type {1}* — «التوجيه {0} يجب أن يكون للنوع {1}» | The term belongs to another document type. | Choose the right term. |
| *Purge already started, can not edit purge file {0}* — «بدأ الحذف بالفعل، لا يمكن تعديل ملف الحذف {0}» | The purge has started. | Nothing to change; resume it if it failed. |
| *Can not delete purge config after starting it* — «لا يمكن حذف ملف إعدادات الحذف بعد بدء تشغيله» | The purge has started. | A started configuration is kept for good. |
| *Only admin user can edit this file* — «يمكن للمستخدم المسؤول فقط تعديل هذا الملف» | The user is not admin. | Sign in as admin. |
| *Only admin user can run the purge* — «يمكن للمستخدم المسؤول فقط تشغيل الحذف» | The user is not admin. | Sign in as admin. |
| *Dry-run preview for purge config {0} written to the Last Run Log field.* — «تمت كتابة معاينة التشغيل التجريبي لملف إعدادات الحذف {0} في حقل سجل آخر تشغيل.» | **Run Purge** was pressed with **Dry Run (preview only)** ticked. | Read **Last Run Log**. |
| *Purge for config {0} has been queued and will run in the background* — «تمت جدولة الحذف لملف الإعدادات {0} وسيعمل في الخلفية» | The real purge was accepted. | Follow it on the Purge Monitor. |
| *Purge configuration {0} is already running in the background (status {1}); it will continue automatically. Re-run it only if it has failed.* — «ملف إعدادات الحذف {0} قيد التشغيل بالفعل في الخلفية (الحالة {1})، وسيستمر تلقائيا. لا تعد تشغيله إلا إذا فشل.» | Run was pressed on a purge that is running. | Nothing; it continues by itself. |
| *Purge configuration file {0} is finished* — «ملف إعدادات الحذف {0} منتهٍ» | Run was pressed on a finished purge. | Nothing to do. |
