---
description: "The Master files only database utility (Beta) deletes every document of a copy of a Nama ERP database with its ledger, stock, cost, debt and vacation effects and keeps the master files and settings: who may run it, its parameters, its dry run, what it resets, what it leaves behind, and its messages."
---

# Master Files Only Database (Beta)

**Master files only database** is a utility that deletes every document of a database with everything the documents produced, and keeps the master files and the settings. It is for a customer who starts over on the same setup, or for a new customer who starts on the settings of another. It runs on a **copy** of the database and can not be undone.

::: danger It is not a purge
A [data purge](/admin/data-purge/data-purge-overview) deletes old years and carries every balance forward. This utility carries nothing forward: afterwards the ledger, the stock, the costs, the debts and the vacation balances are empty, and every balance has to be entered again with opening documents. Never run it on a database that is in use.
:::

::: warning Beta
The utility is still being tried out. It resets fixed assets but no other master file (see [What it leaves behind](#What-it-leaves-behind)), and it refuses a database that holds entries of contracting, CRM, freight (FRM), hospital management (HMS), housing, job orders, manufacturing, real estate or service center. Use it through Namasoft support.
:::

## Opening it

<UtilityLinkBuilder
className="com.namasoft.modules.basic.util.purge.MasterOnlyDbMaker"/>

The launcher starts a **dry run**, which changes nothing. In [the Utility Runner](/admin/reprocessing/utility-runner.md) the utility is listed in the section **Indexing and Size saving** only on a server running in debug mode, because it is Beta. On any other server use the launcher above, or **Run by class name** with the `className` shown in the launcher.

| Run | Who may start it |
|---|---|
| Dry run | The `admin` user, or a user [treated as admin](/platform/security/users-and-login#Treat-As-Admin). |
| Execute | The same, signed in through the Namasoft CRM (the login the support team uses). On a test server running in debug mode any administrator may execute. |

## Parameters

In a link the parameters are written `name=value`, separated by `;` (for example `execute=true;database=mycopy;keepNumbering=true`).

| Parameter | Default | Meaning |
|---|---|---|
| `execute` | off | Delete the documents. Off means a dry run that only lists what would be deleted. |
| `database` | empty | The name of this database, typed again to confirm that it is the one to empty. Needed with `execute`. Upper and lower case do not matter. |
| `keepNumbering` | off | On: the numbering of each document book continues after its last deleted document. Off: every book restarts at its first number. |
| `chunkRows` | 100000 | How many rows one delete statement removes. Accepted from 1,000 to 1,000,000. |

## The dry run

The report is titled **Master files only database**, with the mode **Dry run - nothing was changed**. It shows:

- cards: *documents*, *document types with rows*, *tables to empty*, *rows in them*, *rows other tables keep about them*, *master file rows to reset*, *rows with references to clear*, *foreign keys to switch off meanwhile*, *problems*;
- **Documents**: every document type that has documents, with its rows, its grids and the rows in them;
- **Effects of documents** and **Queues of documents**: the ledger, stock, cost, debt, HR and request tables that would be emptied;
- **What other tables keep about the removed records**: rows to delete and rows that stay, table by table;
- **What the documents kept up to date on master files**: the rows to reset and the fields;
- **References to clear in the records that stay**: every link from a master file or a setting to a document;
- **Foreign keys of the emptied tables that are switched off**, when an earlier run was stopped.

A red alert **Execute is refused until these are solved** lists the problems, if any (see [Problems the dry run lists](#Problems-the-dry-run-lists)).

When there is no problem and no purge is running, the report offers the button **Delete all documents of** followed by the database name. It fills `execute` and `database` itself, needs the Namasoft CRM login, and asks first:

*Every document of the database {database} is deleted with its ledger, stock, cost and balance effects. This can not be undone. Continue?*

## What execute does

In this order:

1. Deletes what other tables keep about each document: aliases, attachments with their files, system entries, approval and revision cases, actions history, versions, field audit, discussions, notifications, pending tasks, e-invoice submission entries, pending entity flows and pending system actions. The same rows of master files stay.
2. Puts fixed assets back. Every fixed asset whose status is not **Disposed** returns to **Initial** and loses its values, dates and depreciation, so that an opening or a purchase document can take it in again. Disposed fixed assets stay as they are. Maintenance dates that a maintenance record wrote on the components of an asset are emptied.
3. Empties every link that a record that stays had to a document.
4. Empties every document with all its grids, and every effect: ledger transactions and balances, debt lines and their matchings, quantity, cost and stock ages transactions, serials, lots and reservations, attendance, salary and vacation entries, reward points, delivery and WMS entries, and the request queues. The numbering rows of the documents go with them; with `keepNumbering` the highest number of every book and prefix is kept.
5. Reads the database again and reports what is left.

How it behaves:

- **Nothing is rolled back.** Every statement is saved as it finishes. A statement that fails is listed under **Failed statements** and the run goes on.
- **A stopped or failed run is finished by running it again.** Each step works only on what is still there. Until then the foreign keys the run switched off stay off; the next run that finishes switches them back on.
- **Restart the application server afterwards.** Its caches still describe the deleted documents.
- **The database files do not shrink.** Shrink them, or back up and restore, as a separate step.

On a demo database of 7 million rows the dry run took 24 seconds and execute about 5 minutes: 217,727 documents of 75 types, 202 tables emptied.

## Running it

1. Restore a backup of the source database under a new name, and point a test server at the copy. No user works on it.
2. Start the dry run. Read the lists with the customer, and solve every problem it reports.
3. A support engineer signed in through the Namasoft CRM presses **Delete all documents of** the database name, or runs the utility with `execute=true;database=` and the name.
4. Read the result **Executed**. The cards *rows left in the emptied tables*, *rows left about removed records*, *master file rows left to reset*, *rows with references left*, *foreign keys left switched off* and *failed statements* must all be 0. If one is not, press **Check again** to list what is left, and run execute again.
5. Restart the application server.
6. Enter the opening balances: journal entries, opening stock documents, and the opening or purchase documents of the fixed assets.

A clean run ends with: *No document, effect of a document or reference to one is left. Restart the application server before using this database: its caches still describe the deleted documents.*

## What it leaves behind

Every result ends with the note: *Not reset by this run: fields that documents maintain on master files other than fixed assets, master records that documents created (cheques, coupons, lots created outside the emptied tables), the POS databases, and the logs that do not belong to a record.*

- **Fields that documents keep up to date on other master files.** Examples measured on the demo copy: employees still *In vacation* or *Resigned* with their dates and salary totals, and post-sales offer lines that still carry claimed quantities and values. Correct them by hand or by import where they matter.
- **Master records that documents created**: cheques, coupons, lots.
- **The POS databases.** Only the main database is emptied.
- **Logs that do not belong to a record**, such as the report log.
- **Settings that name a document type** (books, terms, screen modifiers, criteria, required fields, translations) stay, as they should.

## Problems the dry run lists

The problems are written in English only, inside the report. Each one refuses execute.

| Problem contains | Why | What to do |
|---|---|---|
| *rows of a module this run does not cover yet* | The database holds entries of contracting, CRM, freight (FRM), hospital management (HMS), housing, job orders, manufacturing, real estate or service center. The utility does not know how to reset their balances yet. | Report it to Namasoft support: it needs a product change. |
| *can not be cleared: the column does not accept empty values* | A record that stays points at a document through a field the database does not allow to be empty. | Report it to Namasoft support. |
| *but it is also a grid of* | One grid table belongs both to a document and to a record that stays. | Report it to Namasoft support. |
| *can not be read from the data model* | The grids of a table could not be read. | Report it to Namasoft support. |
| *was created by an older version and keeps attachments from being deleted: drop it with the Create Missing Indexes action of the purge configuration* | The database still has foreign keys from versions before 2020. | Run **Create Missing Indexes** on a [Purge Configuration](/admin/data-purge/purge-configuration-screen); it also drops them. |

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Only an admin user can run the master files only database utility* — «يمكن لمستخدم آدمن فقط تشغيل أداة قاعدة بيانات الملفات فقط» | The user is neither `admin` nor [treated as admin](/platform/security/users-and-login#Treat-As-Admin). | Sign in as an administrator. |
| *Deleting all documents needs an admin user logged in through the Namasoft CRM* — «حذف جميع المستندات يتطلب مستخدم مدير مسجل الدخول من خلال نظام CRM الخاص بنماسوفت» | Execute was started by an administrator who did not sign in through the Namasoft CRM. | Leave it to the support team. |
| *To delete all documents, type the name of this database ({0}) in the database parameter* — «لحذف جميع المستندات اكتب اسم قاعدة البيانات الحالية ({0}) في الخانة database» | `database` is empty or is not the name of the database the server is connected to. | Type the name shown in the message. If it is not the database you meant to empty, stop: the server is connected to another database. |
| *Can not delete all documents while a purge is running* — «لا يمكن حذف جميع المستندات أثناء تشغيل عملية الحذف (Purge)» | A [data purge](/admin/data-purge/running-a-data-purge) has started on this database and has not finished. | Let the purge finish first. |
| *Can not delete all documents: {0} problems have to be solved first, run without execute to list them* — «لا يمكن حذف جميع المستندات: يجب حل {0} مشكلة أولًا، شغّل الأداة بدون execute لعرضها» | Execute was started while the dry run still lists problems. | Run the dry run and solve them. |
| *The run was stopped. Foreign keys it switched off stay off until it is run again and finishes.* | The run was cancelled from the Utility Runner. English only. | Run execute again. |
| *Something is left. The tables below list it.* | The check after the run found rows, references or foreign keys the run did not finish. English only. | Read **Failed statements**, then run execute again. |
