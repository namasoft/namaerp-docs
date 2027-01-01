---
description: "The Master files only database utility deletes every document of a copy of a Nama ERP database with its ledger, stock, cost, debt and vacation effects and keeps the master files and settings: who may run it, its parameters, its dry run, what it resets, what it leaves behind, and its messages."
---

# Master Files Only Database

**Master files only database** is a utility that deletes every document of a database with everything the documents produced, and keeps the master files and the settings. It is for a customer who starts over on the same setup, or for a new customer who starts on the settings of another. It runs on a **copy** of the database and can not be undone.

::: danger It is not a purge
A [data purge](/admin/data-purge/data-purge-overview) deletes old years and carries every balance forward. This utility carries nothing forward: afterwards the ledger, the stock, the costs, the debts and the vacation balances are empty, and every balance has to be entered again with opening documents. Never run it on a database that is in use.
:::

::: tip It covers every module
It empties the entries of every module, including contracting, CRM, freight (FRM), hospital management (HMS), housing, job orders, manufacturing, real estate and service center, and resets their master files (see [What it resets on master files](#What-it-resets-on-master-files)). Only a few members of Namasoft support can start it (see [Opening it](#Opening-it)).
:::

## Opening it

<UtilityLinkBuilder
className="com.namasoft.modules.basic.util.purge.MasterOnlyDbMaker"/>

The launcher starts a **dry run**, which changes nothing. There are two other ways to open it:

- In [the Utility Runner](/admin/reprocessing/utility-runner.md) it is listed in the section **Indexing and Size saving**.
- The screen **Database Cleaner** (`DatabaseCleaner`) has the button **Delete All Documents and Keep Master Files** beside **Start Deleting**. It opens the form of the utility in a new tab and starts nothing. The button shows once the default screen of Database Cleaner has been regenerated.

| Action | Who may do it |
|---|---|
| Start a run, dry run or execute | The `admin` user, or a user [treated as admin](/platform/security/users-and-login#Treat-As-Admin), signed in through the Namasoft CRM (the login the support team uses), and only when the CRM user holds the security level **L1Dragon**. Where signing in through the CRM is switched off, nobody can start it. On a test server running in debug mode any administrator may start it. |
| Open the form, watch a run, read its result | Any administrator. |

An administrator without that login can still press **Run**: the run then fails with one of the messages under [Messages you may see](#Messages-you-may-see).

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

- cards: *documents*, *document types with rows*, *tables to empty*, *rows in them*, *rows other tables keep about them*, *master file lines of one document*, *master file rows to reset*, *rows with references to clear*, *foreign keys to switch off meanwhile*, *problems*;
- **Documents**: every document type that has documents, with its rows, its grids and the rows in them;
- **Master files whose records exist for one document**: today the Insurance Company Approval (`InsuranceCompanyApproval`) of hospital management, which is given for one Patient Admission;
- **Effects of documents** and **Queues of documents**: the ledger, stock, cost, debt, HR and request tables, and the entry tables of the other modules, that would be emptied;
- **What other tables keep about the removed records**: rows to delete and rows that stay, table by table;
- **Lines of master files that held for one removed document**: lines to delete and lines that stay, table by table;
- **What the documents kept up to date on master files**: the rows to reset, what is reset and the fields;
- **References to clear in the records that stay**: every link from a master file or a setting to a document;
- **Foreign keys of the emptied tables that are switched off**, when an earlier run was stopped.

A red alert **Execute is refused until these are solved** lists the problems, if any (see [Problems the dry run lists](#Problems-the-dry-run-lists)).

When there is no problem and no purge is running, the report offers the button **Delete all documents of** followed by the database name. It fills `execute` and `database` itself, needs the same login as starting a run, and asks first:

*Every document of the database {database} is deleted with its ledger, stock, cost and balance effects. This can not be undone. Continue?*

## What execute does

In this order:

1. Deletes what other tables keep about each document: aliases, attachments with their files, system entries, approval and revision cases, actions history, versions, field audit, discussions, notifications, pending tasks, e-invoice submission entries, pending entity flows and pending system actions. The files attached to the discussions and approval steps of the documents go with them. The same rows of master files stay.
2. Deletes the lines of master files that held for one deleted document only: a price, cost, discount or overhead agreed for one Patient Admission in the hospital price lists, and the payments recorded on a Car Insurance Policy. Emptying the link instead would turn such a line into one that holds for everybody. Lines that name no document stay.
3. Resets what the documents kept up to date on master files, where it would stop or mislead the documents entered next (see [What it resets on master files](#What-it-resets-on-master-files)).
4. Empties every link that a record that stays had to a document.
5. Empties every document with all its grids, and every effect: ledger transactions and balances, debt lines and their matchings, quantity, cost and stock ages transactions, serials, lots and reservations, attendance, salary and vacation entries, reward points, delivery and WMS entries, the entries of contracting, real estate, manufacturing, job orders, freight, hospital management and service center, and the request queues. The numbering rows of the documents go with them; with `keepNumbering` the highest number of every book and prefix is kept.
6. Reads the database again and reports what is left.

How it behaves:

- **Nothing is rolled back.** Every statement is saved as it finishes. A statement that fails is listed under **Failed statements** and the run goes on.
- **A stopped or failed run is finished by running it again.** Each step works only on what is still there. Until then the foreign keys the run switched off stay off; the next run that finishes switches them back on.
- **Restart the application server afterwards.** Its caches still describe the deleted documents.
- **The database files do not shrink.** Shrink them, or back up and restore, as a separate step.

On a demo database of 7 million rows the dry run took 24 seconds and execute about 5 minutes: 217,727 documents of 75 types, 202 tables emptied.

## What it resets on master files

Two kinds of fields are reset: a status that no document can continue from once its documents are gone, and a total or a link that belonged to deleted documents. What is still true in reality stays (see [What it leaves behind](#What-it-leaves-behind)).

| Master file | Records | What is reset |
|---|---|---|
| Fixed Asset (`FixedAsset`) | Status is not **Disposed** | Status returns to **Initial**; values, dates, depreciation, useful life and installment are emptied, so that an opening or a purchase document can take the asset in again. Maintenance dates that a maintenance record wrote on the components of the asset are emptied. Location and custodian stay. |
| Letter Of Guarantee (`LetterOfGuarantee`), Bank LC (`BankLC`) | Status is not **Finished**, **Canceled** or **Liquidated** | Status returns to **Initial**, ready for an opening or an issue document. |
| Employee (`Employee`) | **Employee State** is **In Vacation**, set by a vacation document | **Employee State** returns to **Working**. A state typed by hand is not touched. |
| Post Sales Offer (`PostSalesOffer`), its lines | All | **Total Claimed Quantity** and **Total Claimed Value** return to 0. |
| Custody (`FACustody`) | All | The link to its last custody document is emptied. Its status, price and holders stay. |
| Price List (`SalesPriceList`), its lines | All | The link to the sales order that created the price is emptied. The price stays. |
| Purge Configuration (`PurgeConfig`) | **Purge Status** is not **Initial** | **Purge Status** returns to **Initial**, and the batch counters and the **Last Run Log** are emptied. The range that the earlier purge closed is open again: documents dated inside it are accepted, and the purge configuration can be edited, deleted or run again. |
| Real estate: RE Project, Square, Block, RE Land, RE Building, RE Floor, RE Unit group, Rental Unit (`RERentalUnit`) | All | **Is sold**, **Waived**, **Partially Sold** and **Handed Over** are switched off, and **Buyer** and **Handover Date** are emptied, so that a sales contract or an opening sales document accepts the estate again. The owner of a sold estate returns to the owner named on its sales document, the one who owned it before the sale. **Is Rented**, **Reserved For Rent**, **Reserved** and **Partially Rented** are switched off, so that a rent contract accepts the estate again. The current value, the purchase value, the assigned cost and the actual contracting costs return to 0. A block or a land that was **Sold** or **Reserved** becomes **Available** again, unless a user set its status. |
| RE Investment Fund, Maintenance Fund | All | The totals of investments, deposits and collections return to 0. |
| Project Contract (`ProjectContract`), Contractor Contract (`ContractorContract`): terms, conditions, scheduled payments | All | **Finished Contract** is switched off: the final extract that finished the contract is gone. On each term the quantity **From Extract** returns to **Quantity From Opening Extracts**; the executed quantities, the payment percentage, the phase quantities and the actual cost return to 0. On each condition the added, deducted and other values return to 0 and a completed condition becomes not completed. On scheduled payments what receipts paid returns to 0. |
| Contracting Estimated Budget, Contracting Executive Budget: terms | All | The actual cost and quantities return to 0. |
| Product (`SrvCProduct`) of the service center | All | Its status, the date of the status and the contract status are emptied. |
| Customer Car (`SubItem`) | All | The customer, branch, department, salesman and warehouse it was allocated to are emptied. Its status returns to the initial status of the status configuration of its item. |
| Machine (`MnMachine`) | All | **Original Customer** and the original contact are emptied. The current customer stays. |
| Car Insurance Policy (`SICustomerInsurancePolicy`) | All | Paid returns to 0 and remaining to the policy value; a policy paid by receipts becomes **Unpaid**; a policy requested or received from the supplier returns to **Initial**. Delivered policies, and what was paid to the supplier, stay. |
| FRM Location (`FRMLocation`) | All | The consumed capacity returns to 0, the remaining capacity to the capacity, and the location is free. |
| Bed, HMS Room, Patient of hospital management | All | Beds are not reserved, rooms are empty, and the room and bed of each patient are emptied. |
| Manufacturing Mold (`MFGMold`) | Status is not **Disposed** | Its count, current value, consumed value and status are emptied. |

## Running it

1. Restore a backup of the source database under a new name, and point a test server at the copy. No user works on it.
2. A support engineer signed in through the Namasoft CRM with the security level **L1Dragon** starts the dry run. Read the lists with the customer, and solve every problem it reports.
3. The same engineer presses **Delete all documents of** the database name, or runs the utility with `execute=true;database=` and the name.
4. Read the result **Executed**. The cards *rows left in the emptied tables*, *rows left about removed records*, *master file lines of one document left*, *master file rows left to reset*, *rows with references left*, *foreign keys left switched off* and *failed statements* must all be 0. If one is not, press **Check again** to list what is left, and run execute again.
5. Restart the application server.
6. Enter the opening balances: journal entries, opening stock documents, the opening or purchase documents of the fixed assets, and the opening documents of the other modules in use, such as the rent contracts of the units that are rented and the extracts of the running contracts.
7. Enter a new **Job Offer** (`JobOffer`) for every employee who is to be paid. Payroll reads the job offer of the employee, and the old ones are deleted. The job offer is accepted whatever the state of the employee. It sets the employee to **Working**, empties the **Firing Date**, sets the **Commencement date** to its own start date and rebuilds the salary information from its own lines.

A clean run ends with: *No document, effect of a document or reference to one is left. Restart the application server before using this database: its caches still describe the deleted documents.*

## What it leaves behind

Every result ends with the note: *Not reset by this run: what is still true of the real thing on master files (disposed assets, employees who left, custodies and their holders, used coupons and receipt papers, last prices, employees in housing beds), master records that documents created (cheques, coupons, lots created outside the emptied tables), the POS databases, and the logs that do not belong to a record.*

- **What is still true in reality.** Disposed fixed assets with their values; employees who left (**Resigned**, **Dismissed** and the other states) with their **Firing Date**; the **Commencement date** and salary information of every employee, until a new job offer replaces them; the status and holders of a custody; used discount coupons; used receipt papers; last purchase prices; the employee of a housing bed; the history of a lead.
- **Documents that describe a plan** are deleted like every document and have to be entered again: standard prices of manufacturing, manual demands, sales forecasts, contract updates.
- **Fields that documents keep up to date on master files other than those under [What it resets on master files](#What-it-resets-on-master-files).** They stay as the documents left them.
- **Master records that documents created**: cheques, coupons, lots.
- **Closed fiscal periods.** A fiscal period that was closed stays closed. Open the periods in which the new documents are dated.
- **The archive database of an earlier data purge.** If the database was purged before, what the purge copied to the archive database stays there. Do not connect a copy that starts another customer to that archive.
- **The POS databases.** Only the main database is emptied.
- **Logs that do not belong to a record**, such as the report log.
- **Settings that name a document type** (books, terms, screen modifiers, criteria, required fields, translations) stay, as they should.

## Problems the dry run lists

The problems are written in English only, inside the report. Each one refuses execute.

| Problem contains | Why | What to do |
|---|---|---|
| *can not be cleared: the column does not accept empty values* | A record that stays points at a document through a field the database does not allow to be empty. | Report it to Namasoft support. |
| *but it is also a grid of* | One grid table belongs both to a document and to a record that stays. | Report it to Namasoft support. |
| *can not be read from the data model* | The grids of a table could not be read. | Report it to Namasoft support. |
| *was created by an older version and keeps attachments from being deleted: drop it with the Create Missing Indexes action of the purge configuration* | The database still has foreign keys from versions before 2020. | Run **Create Missing Indexes** on a [Purge Configuration](/admin/data-purge/purge-configuration-screen); it also drops them. |

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Only an admin user can run the master files only database utility* — «يمكن لمستخدم آدمن فقط تشغيل أداة قاعدة بيانات الملفات فقط» | The user is neither `admin` nor [treated as admin](/platform/security/users-and-login#Treat-As-Admin). | Sign in as an administrator. |
| *The master files only database utility runs only for a user logged in through the Namasoft CRM* — «أداة قاعدة بيانات الملفات فقط تعمل فقط لمستخدم مسجل الدخول من خلال نظام CRM الخاص بنماسوفت» | A dry run or an execute was started by an administrator who did not sign in through the Namasoft CRM. | Leave it to the support team. |
| *The master files only database utility needs a Namasoft CRM user of the security level {0}* — «أداة قاعدة بيانات الملفات فقط تتطلب مستخدمًا في نظام CRM الخاص بنماسوفت بمستوى الصلاحية {0}» | The user signed in through the Namasoft CRM, but the CRM user does not hold the security level named in the message (`L1Dragon`). | Ask a member of Namasoft support who holds that level. |
| *To delete all documents, type the name of this database ({0}) in the database parameter* — «لحذف جميع المستندات اكتب اسم قاعدة البيانات الحالية ({0}) في الخانة database» | `database` is empty or is not the name of the database the server is connected to. | Type the name shown in the message. If it is not the database you meant to empty, stop: the server is connected to another database. |
| *Can not delete all documents while a purge is running* — «لا يمكن حذف جميع المستندات أثناء تشغيل عملية الحذف (Purge)» | A [data purge](/admin/data-purge/running-a-data-purge) is running on this database right now. A purge that finished or failed does not stop the run: its purge configuration returns to **Initial**. | Let the purge finish first. |
| *Can not delete all documents: {0} problems have to be solved first, run without execute to list them* — «لا يمكن حذف جميع المستندات: يجب حل {0} مشكلة أولًا، شغّل الأداة بدون execute لعرضها» | Execute was started while the dry run still lists problems. | Run the dry run and solve them. |
| *The run was stopped. Foreign keys it switched off stay off until it is run again and finishes.* | The run was cancelled from the Utility Runner. English only. | Run execute again. |
| *Something is left. The tables below list it.* | The check after the run found rows, references or foreign keys the run did not finish. English only. | Read **Failed statements**, then run execute again. |
