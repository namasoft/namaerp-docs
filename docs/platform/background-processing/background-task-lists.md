---
description: "Five feature-specific background lists: End Stock Taking Tasks, Stock Ages Tasks, Unmatched Debt Ages, Distribute Contracting Cost On Real Estate Tasks and the WebEngage Send Log. What fills each one, when a row leaves, and the retry and cancel actions."
---
# Background Task Lists

Each of these lists belongs to one feature. A task list keeps a row only while the work waits or after
it failed: a task that runs successfully is deleted. A row you can see is therefore pending or broken.

| List | Menu | Filled by | A row leaves when |
|---|---|---|---|
| End Stock Taking Tasks | Administration → Settings | The End Stock Taking task buttons | The task succeeds, or **Cancel Task** |
| Stock Ages Tasks | Administration → Settings | Processing quantity transactions while stock ages are tracked | The task succeeds |
| Unmatched Debt Ages | Administration → Settings | Debt-ages processing of a manual debt line it could not satisfy | The line is satisfied on a later run |
| Distribute Contracting Cost On Real Estate Tasks | Contracting → Costs | Contracts and cost documents when estate cost is pushed to units | The task succeeds |
| WebEngage Send Log | Administration → Settings | The WebEngage send entity flow, one row per attempt | Never; it is a log |

Task statuses: **Initial**, **Retry**, **Failed**, **Blocked**. A failed run adds 5 to **Trials** (1 for an
unexpected error). Once **Trials** passes **Max Retry Number For Pending Tasks**
(`value.info.maxRetrayNumForPendingTasks`, see [Global Configuration: notifications](/platform/global-config/global-config-notifications#Sending-settings)), the
task becomes **Blocked**. Failed and Blocked tasks are not picked up again until you retry them.

## End Stock Taking Tasks

Menu: Administration → Settings → End Stock Taking Tasks.

Used only when **Schedule Stock Taking Actions** (`value.scheduleStockTakingActions`) is on in
[Stock Taking Configuration](/modules/supplychain/configuration/stock-taking-configuration). The heavy end-of-count work then runs in the background, inside the
**Stock Taking Actions Processing Times** (`value.stockTakingActionsTime`) windows, instead of on save.

What creates a task:

| Action (on the End Stock Taking form or list, More menu) | Task Type (`taskType`) |
|---|---|
| **Create Task To Change Status to Ended** (`requestEndTaking`) | **Ended** |
| **Create Task To Change Status to Ended and Active** (`requestEndAndActivateTaking`) | **Ended & Active** |
| **Preview Stock Items On Date**, when **Show Stock Taking Lines In List View Instead Of Grid** (`value.useStockTakingListViewInsteadOfGrid`) is also on | **Recalculate Quantity Based On Value Date** |

An End Stock Taking has at most one task; pressing a button again reuses it. The task runs as the user
who pressed the button (**Requester**), with that user's dimensions and language.

While the option is on, an End Stock Taking cannot change status by saving, and cannot be saved at all
while it has a task. The refusals are listed in [Stock Taking: messages](/modules/supplychain/stock-taking#Messages-you-may-see).

Columns: **End Stock Taking** (`endStockTaking`), **Task Type**, **Status**, **Submission Date**
(`submitionDate`), **Execution Date**, **Trials**, **Error Message**, **Error Description**, **Requester**.

Actions on the selected rows:

- **Retry Task** (`retryTask`) — sets the status to **Retry**; the task runs in the next window.
- **Cancel Task** (`cancelTask`) — deletes the task. The End Stock Taking keeps its current status.

## Stock Ages Tasks

Menu: Administration → Settings → Stock Ages Tasks.

When stock ages are tracked ([Stock Ages Configuration](/modules/supplychain/configuration/stock-ages-configuration)), processing a quantity transaction
rewrites its stock-age lines and queues one task per **Stock Ages Index** (`stockAgesIndex`), the item
plus the tracked dimensions. Several changes to the same index share one task. Running a task can queue
tasks for related indexes; **Called From Index** (`calledFromIndex`) names the index that queued it.

- Runs only inside **Stock Ages Processing Times** (`value.stockAgesProcessingTimes`), and waits while a data purge is running.
- Picks tasks with status Initial, Retry or empty.
- A failed task stops the stock-age figures of that index from updating and raises the critical error
  *There are failed stock ages tasks, please contact customer support* (see [Critical Errors at Login](/admin/troubleshooting/critical-errors)).

Columns: **Called From Index**, **Submission Date**, **Status**, **Stock Ages Index**, **Execution Date**,
**Trials**, **Error Message**, **Error Description**.

Action: **Retry Processing Stock Ages Task** (`retryProcessingStockAges`) clears the status of the
selected tasks, so they run in the next window.

## Unmatched Debt Ages

Menu: Administration → Settings → Unmatched Debt Ages.

Not a task list. It holds the manual debt lines that debt-ages processing could not satisfy. A manual
debt line is a line that names the invoice a document settles, such as the **Invoices** grid of a
[receipt or payment voucher](/modules/accounting/money-in-and-out/receipts-and-payments), also filled by
[Aging Allocation](/modules/accounting/money-in-and-out/aging-allocation).

| Column | Meaning |
|---|---|
| **Account**, **Subsidiary** (`account`, `subsidiary`) | Where the debt is tracked. |
| **Document #** (`origin`), **Origin Value Date** | The settling document. |
| **Invoice** (`invoice`), **Invoice Value Date** | The invoice it names. |
| **Component Effect Type** (`effectType`), **Value** | The manual line's effect and amount. |
| **Error Description** | *Could not satisfy manual debt line from document {0} to document {1}, account {2}, and subisidiary {3} with value {4}*, always in English. |
| **Negatively Matched** (`negativelyMatched`) | Ticked when the line asks for more than is still open on the invoice or on the settling document. |

The rows of a document are rebuilt each time a ledger request for that document, or for the invoice it
names, is processed again; a line that now matches disappears. With
**Reprocess All Unmatched Debt Ages Every Time** (`value.info.trackDebtAgesOn.reprocessAllUnmatchedDebtAgesEveryTime`,
[Global Configuration: debt ages](/platform/global-config/global-config-accounting#Debt-ages)) on, every run re-examines every row. To re-run them all at once, see
[Reprocess Unmatched Debt Ages Only](/admin/reprocessing/reprocess-ledger-and-debt-ages#Reprocess-Unmatched-Debt-Ages-Only).

## Distribute Contracting Cost On Real Estate Tasks

Menu: Contracting → Costs → Distribute Contracting Cost On Real Estate Tasks.

The queue behind [Pushing Cost onto Real Estate Units](/modules/contracting/costs/contracting-realestate-cost-bridge).

| Distribute Cost Type (`distributeCostType`) | Queued when |
|---|---|
| **Estimated Cost** | A document of the type set in **Calculate Estate Estimated Cost With** (`value.calculateEstateCostFrom`, [Contracting Configuration](/modules/contracting/contracting-configuration)) is saved or deleted, or its estate changes (one task for the old estate, one for the new). |
| **Actual Cost** | A cost document updates the actual cost of a project contract. |
| **Create Estate Cost Entries** | A cost document is processed. |

Columns: **Target Record** (`targetRecord`), **Project** (`project`), **Distribute Cost Type**,
**For Apply** (`forApply`: ticked to add the cost, clear to take it back), **Requester**, **Status**,
**Execution Date**, **Submission Date**.

A task runs as its **Requester** (the `admin` user when empty). A run that returns an error marks the
task **Failed**; an unexpected error leaves it **Initial**, so it runs again. The list has no actions:
processing the contract or cost document again queues a new task.

## WebEngage Send Log

Menu: Administration → Settings → WebEngage Send Log.

Written only by the entity flow [EAWebEngageSendInvoice](/entity-flows/supplychain/EAWebEngageSendInvoice), one row per invoice sent. Nothing here is
queued or retried. With **Check Before Send** (Parameter 7) on, an invoice that already has a row with
**Success** ticked is not sent again.

| Column | Content |
|---|---|
| Document type, **Document #** (`document`) | The sales invoice or return. |
| `eventName` | The event name from Parameter 4. |
| **Send Date**, **Success** (`sendDate`, `success`) | When it was sent, and whether WebEngage accepted the event. |
| **Error Message** | The customer-profile and event errors, joined by a vertical bar. |
| **Request Body**, **Response** (`requestBody`, `response`) | The event call. Filled only when Parameter 14 is `true`. |
| **User Request Body**, **User Response** (hidden columns) | The customer-profile call. Filled only when Parameter 14 is `true`. |

## Related

- [System Actions](/platform/background-processing/system-actions) and [Pending Tasks](/platform/background-processing/pending-tasks) — the general queues.
- [Stock Taking](/modules/supplychain/stock-taking) — the End Stock Taking document.
