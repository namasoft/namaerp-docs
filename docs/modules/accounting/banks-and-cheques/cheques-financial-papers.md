---
entities: [FinancialPaper, FPBook, OpenningFinancialPaper, FinancialPaperCancel, FPPartialPayment, FPTransfer, FinancialPaperAgio, FinancialPaperAgioReturn, FPReceiptRequest]
menu: Banks → Master Files → Commercial Paper
---

# Cheques & Financial Papers (Lifecycle)

A cheque isn't just an amount; it's a paper with a journey: it's received, deposited at the bank, collected or returned, and may be endorsed to another party or discounted before its due date. Tracking all that by hand is a nightmare, so Nama treats every cheque or bill as a **financial paper** with a **status** that moves through a clear lifecycle, driven by a set of specialized documents.

::: info Required license
Financial papers are part of the banks license `accounting-banks`.
:::

## The financial paper and its status

The **Commercial Paper** (`Banks > Master Files > Commercial Paper`) represents the cheque or bill of exchange. Its key fields: the **paper direction** (**Received** from a customer or **Issued** to a supplier), the **paper type** (**Cheque** or **Bill Of Exchange**), the **value**, **due date**, **cheque number**, **bank**, and **beneficiary/issuer**, the **commercial-paper book** it belongs to, and the **status**.

![The Commercial Paper screen](../../../ar/modules/accounting/images/cheques/financial-paper-en.png)

The paper is rarely created on its own; it's usually generated from a **receipt voucher** (for received papers) or a **payment voucher** (for issued papers), then its status moves via the documents below. The possible statuses:

| Status | Meaning |
|---|---|
| **Created** | The paper has been created but not yet received. |
| **Received** | The incoming paper has been received and is in your custody. |
| **Issued** | The outgoing paper has been issued to an external party. |
| **Portfolioed** | Deposited into the bank portfolio for collection. |
| **Postponed Portfolioed** | Deposited as a postponed deposit (before the due date). |
| **Agio** | Discounted at the bank before its due date (accelerated collection at a discount). |
| **Endorsed** | Endorsed (transferred) to another party. |
| **Collected** | Its value has actually been collected. |
| **Temporary / Finally Bounced** | Bounced temporarily (retryable) or finally. |
| **Partial Paid / Partial Cancel** | Part of its value has been paid/cancelled. |
| **Cancelled** | The paper has been cancelled. |

## The commercial-paper book

The **Commercial Paper Book** (`Banks > Settings > Commercial Paper Book`) organizes the papers' numbering and custody — just like a physical chequebook — so you know which papers are in which book and with whom. A book can also carry a **Receipt Book**: a pad of numbered receipts handed out against the cheques, described in [Receipt Books](/platform/payments/receipt-books).

| Field | Id | Rule |
|---|---|---|
| **Type** | `type` | Required: **Cheque** or **Bill Of Exchange**. |
| **Bank account** | `bankAccount` | Required for a cheque book, unless **Received Papers Book** is ticked or the Accounting option **Allow Cheque Book Without Bank Account** (`allowChequeBookWithoutBankAccount`) is on. |
| **Received Papers Book** | `receivedPapersBook` | Ticked: a book for received papers. The **Book** field of a paper offers only received-papers books for a received paper, and only the other books for an issued one. |
| **Custodian** | `custodian` | The employee holding the book. Informational. |
| **Receipt Book** | `rbook` | Must have **Used With Commercial Papers Books** ticked; cannot be swapped once one of its receipts is attached to a paper (see the messages). |
| **Cheques Count** | `chequesCount` | Number of papers **Generate Cheques** creates. |
| **Automatic Coding**, **Prefix**, **Suffix First Number**, **Suffix Maximum**, **Suffix Length** | `autoCoding.*` | The papers' codes. Cannot be changed once a saved paper uses the book: *Can not change auto coding as the record was used in documents* (no Arabic text). With **Automatic Coding** off and a first/last number set, a paper's code suffix must fall in that range and **Suffix Length** is required. |
| **Omitted Chars From Prefix** | `omittedCharsNum` | When an issued paper of this book is saved with no cheque number, its **Cheque Number** becomes its code minus this many leading characters. |

An issued paper can move to another book only while it is **Created**: *You can change the book only when paper status is created* — «يمكن تغيير الدفتر فقط إذا كانت حالة الورقة منشئة».

## The documents that drive the cycle

- **Opening Commercial Paper** (`Banks > Cheques > Opening Commercial Paper`) — to enter existing papers at go-live with their balance and current status.
- **Bank Portfolio**, **Postponed Bank Portfolio**, **Postponed Portfolio Return** and **Bank Notice** — deposit received papers at the bank and record their collection or bounce; see [Bank Portfolio and Bank Notice](/modules/accounting/banks-and-cheques/bank-portfolio-and-bank-notice).
- **Agio** (`Banks > Cheques > Agio`) and **Commercial Paper Agio Return** — discounting the paper at the bank before its due date for a commission, and reversing it.
- **Commercial Paper Cancel** — to cancel a paper.
- **Commercial Papers Partial Payment** — to record payment of part of a paper's value.
- **FP Transfer** — to move a paper to another party or custody.
- **Commercial Papers Receipt Request** — to request receiving a paper before recording it.

Opening, cancel, partial payment, transfer and agio are described below.

![The Bank Portfolio screen](../../../ar/modules/accounting/images/cheques/bank-portfolio-en.png)

::: tip A simplified lifecycle for a received cheque
Receive (receipt voucher) → Received → Deposit (bank portfolio) → Portfolioed → Bank notice of collection → Collected. And if it bounces: bank notice of return → Temporary/Finally Bounced.
:::

Each of these documents moves the paper's status and records its appropriate accounting effect (moving the value between a "cheques under collection" account and the bank account, for example), and the source of these accounts is each document's term.

### Rules every paper document shares

- Each line writes a status entry on its paper dated with the document's value date; the paper's status is the latest entry's. A paper appears once per document.
- A paper cannot be used at a date earlier than a later document that already moved it, and cannot get the same status twice in a row from two documents (two portfolios, for example) — see the messages below.
- Removing a line or deleting the document returns the paper to its previous status. The portfolio documents, Bank Notice, partial payment, opening and agio refuse this once a later document has moved the paper.
- Changing the value date of a saved document is refused when it would reorder the paper's status history.

## Opening, cancel, partial payment and transfer

The accounts each document books are on [Commercial Paper Document Terms](/modules/accounting/document-terms/acc-terms-commercial-papers).

### Opening Commercial Paper

Loads papers that exist at go-live (`OpenningFinancialPaper`).

- **Status** (`lines.status`), required: **Endorsed**, **Issued**, **Portfolioed**, **Received**, **Temporary Bounced** or **Agio**. On save the paper gets that status and the entry uses the term tab of that status; a line whose tab is empty is refused (*Receiving Account Sides are not Set* and the like).
- **Bank account** (`lines.bankAccount`) — on save, a paper with no bank account takes it.
- **Creating the papers from the document:** with the Accounting option **Create Commercial Papers From Opening Document** (`createFinancialPapersFromOpeningDocument`), leave **Paper** empty and fill the creation columns on the line (**Paper Code**, **Book**, **Cheque Number**, **Amount**, **Currency**, **Due Date**, ...). **Due Date** is required, and either **Book** or **Paper Code**: *Commercial paper book can not be empty* — «دفتر الورقة التجارية لا يمكن أن يكون فارغًا». The paper is created as received, or issued when the line status is **Issued**. Deleting the document deletes those papers when **Delete Generated Commercial Paper When Deleting Owner Document** is on. Without the option, **Paper** is required.

### Commercial Paper Cancel

| Term setting | Papers accepted | Status after save | Entry |
|---|---|---|---|
| Default | **Issued**, **Endorsed**, **Temporary Bounced**, **Received** | **Cancelled** | Term pair on the paper value |
| **Partial Cancel** | Also **Collected**, **Partial Cancel**, **Partial Paid** | **Partial Cancel** until the papers' cancelled total reaches its value, then **Cancelled** | Term pair on **Cancel Value** |
| **Use with created cheaques only** | **Created** only: *Commercial Paper status should be Created* (no Arabic text) | **Cancelled** | None |

Line fields: **Cancel Value** (`lines.cancelValue`; without **Partial Cancel**, or when left empty, it is the paper value), **Rejection Reason** (`lines.rejectionReason`), **Rejection Reference** (`lines.rejectionRef`: Journal Entry, Receipt Voucher or Commercial Paper). A **Finally Bounced** paper cannot be cancelled; settle it with a partial payment.

### Commercial Papers Partial Payment

Records payment of part of a paper (`FPPartialPayment`), typically a bounced cheque settled in instalments.

- Accepts a received paper in **Partial Paid**, **Received**, **Temporary Bounced** or **Finally Bounced** (not Finally Bounced when the term has **Prevent Save If Paper Status Is Finally Bounced**). Issued papers (term **Use Issued Commercial Paper Instead Of Receipt**) are not status-checked.
- A paper that carries a bank account must carry the header's **Bank account**.
- **Partial Paid Value** (`lines.partialPaidValue`) — the amount paid now; the entry is booked on it. It cannot exceed what is unpaid.
- **Unpaid Value** (`lines.unPaidValue`) — calculated: paper value − all partial payments including this line.
- **Paper Delivered To The Customer** (`lines.paperDeliveredToTheCustomer`) — allowed only when this line leaves nothing unpaid.
- Status after save: **Partial Paid**; **Collected** once the partial payments reach the paper value.

### FP Transfer

Moves papers to another party or custody (`FPTransfer`) without changing their status. Papers in **Created** or **Cancelled** are refused.

| Field | Id | Rule |
|---|---|---|
| **Subsidiary** / **To Subsidiary** | `lines.subsidiary`, `lines.toSubsidiary` | Employee, Bank account or Safe: the custody the paper leaves and the one it goes to. When **Subsidiary** is filled, the paper's subsidiary becomes **To Subsidiary** on save. |
| **Concerned Party** / **To Concerned Party** | `lines.concernedParty`, `lines.toConcernedParty` | Customer, Supplier, Account or Employee. When **To Concerned Party** is filled, it becomes the paper's concerned party on save. |
| **To Branch**, **To Department**, **To Analysis Set**, **To Sector** | `toDimensions.*` | Dimensions of the "To" entry lines; empty → the document's. |

The entry books the paper value on the term's From pair and To pair. The To pair uses **To Subsidiary** and **To Concerned Party** (empty → **Subsidiary** and **Concerned Party**) and the To dimensions.

### Agio and Commercial Paper Agio Return

**Agio** (`FinancialPaperAgio`) discounts papers at the bank before their due date; **Commercial Paper Agio Return** (`FinancialPaperAgioReturn`) undoes it.

| Document | Papers accepted | Status after save |
|---|---|---|
| **Agio** | **Received** or **Temporary Bounced** | **Agio** |
| **Commercial Paper Agio Return** | **Agio** | **Received** |

A paper that carries a bank account must carry the header's **Bank account**.

| Field | Id | Rule |
|---|---|---|
| **Agio \| Value**, **Agio \| %** | `lines.agioValue`, `lines.agioPercentage` | The bank's discount. Enter either one; a value recalculates the percentage, otherwise the percentage gives the value (percent of the paper value). |
| **Deduction1 \| Value / %** … **Deduction3 \| Value / %** | `lines.deduction1.value`, `lines.deduction1.percent` … `deduction3` | Three further charges, entered the same way. A non-zero deduction needs its account pair on the term. |
| **After Agio Value** | `lines.afterChargesValue` | Calculated: paper value − agio − the three deductions. |

The entry books the paper value on the term's **Paper Effect** pair, and the agio value and each deduction on their **Agio Effect** pairs. Deleting the document, or removing a line, is refused once a later document has moved the paper.

## Driving the cycle from the paper itself

You do not have to leave the **Commercial Paper** and go hunting for the right screen. Standing on a saved paper, the buttons below open the next document already carrying that paper — its value, due date, bank account, concerned party and rate — as a new record for you to complete and save:

- **Create Bank Portfolio** — deposits this paper at the bank for collection. The usual next step for a received cheque.
- **Create Bank Notice** — records the bank's verdict on it: collected, or returned.
- **Create Receipt Voucher** / **Create Payment Voucher** — raises the voucher that receives or pays this paper, when the paper was entered first and the voucher has yet to be written.
- **Create Commercial Paper Cancel** — cancels the paper.

Each of these buttons needs the paper **saved** first; on an unsaved paper there is nothing yet for the new document to point at.

On the **Commercial Paper Book** there is one more:

- **Generate Cheques** — creates the book's papers in bulk instead of one at a time. Fill in the **cheques count** and the auto-coding parameters first, and note that it works only for a book of **issued cheques**: a book of bills of exchange, or a received-papers book, will not generate.

## Printing on bank forms

Printing the cheque itself uses **bank-specific templates** (Ahli United, Arab African, Audi, CIB, Gulf, NBAD, NBE, QNB...) within the cheque forms `SYSF-BNK-CHQ-*`, so the cheque comes out matching each bank's format.

## Reports and forms

- Reports: commercial-paper statement `SYSR-BNK001`, cheques under collection `SYSR-BNK002`, cheques by status `SYSR-BNK003`, financial-paper books `SYSR-BNK004` (see [Account statements & trial balance](../financial-reporting/reports-account-statements-and-trial-balance.md)).
- Forms: bank portfolio `SYSF-BNK003`, bank notice `SYSF-BNK004`, paper transfer `SYSF-BNK005`, paper cancel `SYSF-BNK006`, agio `SYSF-BNK007`, agio return `SYSF-BNK008`, opening paper `SYSF-BNK009`, receipt request `SYSF-ACC013`.

::: details Samples: commercial-paper reports and the receipt-request form
**Commercial-paper statement** (`SYSR-BNK001`) — the received cheques by due date, with their status and bank:

![Commercial-paper statement sample (SYSR-BNK001)](../../../ar/modules/accounting/images/reports/SYSR-BNK001-en.png)

**Cheques under collection** (`SYSR-BNK002`), grouped by the collecting bank:

![Cheques under collection sample (SYSR-BNK002)](../../../ar/modules/accounting/images/reports/SYSR-BNK002-en.png)

**Cheques by status** (`SYSR-BNK003`):

![Cheques by status sample (SYSR-BNK003)](../../../ar/modules/accounting/images/reports/SYSR-BNK003-en.png)

**Commercial papers receipt request** form (`SYSF-ACC013`):

![Commercial papers receipt request form (SYSF-ACC013)](../../../ar/modules/accounting/images/forms/SYSF-ACC013-en.png)
:::

## For Support

- **"The paper's status won't advance"** — each transition needs its document: deposit via the portfolio, collection/return via the bank notice. Check that the right document was issued and processed.
- **"A bounced cheque doesn't return to the customer's balance"** — a **bank notice** of return must be issued to move the status and reverse the effect.
- **"The wrong cheques-under-collection/bank account in the entry"** — its source is the relevant document's term (portfolio/notice/agio); review the [Document terms](../support/accounting-document-terms.md) reference.
- **"The cheque doesn't print in the correct bank format"** — make sure the cheque template for the right bank is selected.
- Processing and reprocessing a stuck document are in [How documents are processed into accounting effects](../support/accounting-request-processing.md).

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Commercial paper {0} is repeated in line {1}* — «الورقة التجارية {0} مكررة في السطر رقم {1}» | The same commercial paper appears on two lines of the document. | Delete the duplicate line; each paper moves once per document. |
| *You can not change value date from {0} to {1} because the entry {2} with value date {3} and creation date {4} was found,this error occurred with document {5}* — «لا يمكن تغيير التاريخ الفعلي من {0} إلى {1} بسبب وجود مدخل في الجدول النظامي للمستند {2} بتاريخ فعلي {3} وتاريخ إنشاء {4} , حدث هذا الخطأ في المستند {5}» | Changing the document's value date would re-order the paper's status history — the status entry named would end up on the wrong side of this document. | Leave the value date as it is, or unwind the later status documents for that paper first. |
| *The number {0} must be in range {1} - {2}* — «يجب أن يقع الرقم {0} داخل النطاق {1} - {2}» | The paper's number falls outside the **first number — last number** range declared on its commercial-paper book. | Use a number inside the book's range, or widen the range on the book. |
| *You cannot change receipt book {0} because its receipt paper {1} is used with commercial paper {2}* — «لا يمكنك تغيير دفتر الإيصالات {0} لأن الإيصال {1} منه مستخدم في الورقة التجارية {2}» | The **receipt book** on a commercial-paper book is being swapped while one of its receipts is already attached to a paper. | Detach the receipt from the paper, or keep the book as it is. |
| *Receipt book {0} cannot be used with commercial paper books* — «دفتر الإيصالات {0} لا يمكن استخدامه مع دفاتر الأوراق التجارية» | The receipt book chosen does not have **used with financial book** ticked. | Tick that flag on the receipt book, or choose one that already has it. |
| *Commercial Paper status should be either Temporary Bounced or Received* — «الورقة التجارية لا بد أن تكون مرفوضة مؤقتا أو مستلمة» | A **Commercial Paper Cancel** line names a paper whose status is not one of Issued, Endorsed, Temporary Bounced or Received, so it cannot be cancelled outright. | Check the paper's current status; a collected or already-cancelled paper is not cancelled here. |
| *Commercial Paper status should be either Temporary Bounced or Received or collected or partial cancelled* — «الورقة التجارية لا بد أن تكون مرفوضة مؤقتا أو مستلمة أو محصلة أو ملغاة جزئيا» | The same check when the cancel term has **Partial Cancel**. | As above. |
| *Cannot use Commercial Paper {0} in this date because there is another process proceeding it* — «لا يمكن استخدام الورقة التجارية {0} في هذا التاريخ لوجودها في مستند بعد هذا التاريخ» | Another document already moved this paper at a later value date. | Date this document after that one, or undo the later document first. |
| *Cannot use Commercial Paper  {0} in this document because previous step in {1} had the same effect* | The previous document on this paper already set the status this one sets (two portfolios in a row, for example). No Arabic text; it appears in English on Arabic screens. | Check the paper's history; the step is already done. |
| *Cannot Delete Commercial Paper {0} because another process is made to it* — «لا يمكن حذف الورقة التجارية {0} لكونها مستخدمة في عملية أخرى» | A Bank Notice, partial payment, opening or agio document is being deleted, or one of its papers removed, after a later document moved that paper. | Delete the later document first. |
| *Commercial Paper {0} status should be partial paid ,received ,temporary bounced or finally bounced* — «حالة الورقة التجارية {0} يجب أن تكون مسددة جزئياً أو مستلمة أو مرفوضة مؤقتا أو مرفوضة نهائياً» | A partial-payment line names a received paper in another status. With **Prevent Save If Paper Status Is Finally Bounced** the message ends at "temporary bounced". | Check the paper's status. |
| *In commercial paper {0} partial paid {1} must be less than or equal to unPaid value {2}* — «في الورقة التجارية {0} القيمة المسددة {1} يجب أن تكون أقل من أو تساوي القيمة الغير مسددة {2}» | The partial paid value exceeds what earlier partial payments left unpaid. | Reduce **Partial Paid Value** to the unpaid value. |
| *Commercial Paper {0} is not fully paid, you can not select the field {1}* — «الورقة التجارية {0} غير مسددة بالكامل، لا يمكنك اختيار الحقل {1}» | **Paper Delivered To The Customer** is ticked on a line that leaves part of the paper unpaid. | Untick it until the last payment. |
| *Commercial Paper {0} status can not be Created or Cancelled* — «لا يمكن أن تكون حالة الورقة التجارية {0} منشأة أو ملغية» | An FP Transfer line names a paper still Created or already Cancelled. | Transfer only papers in circulation. |
| *Commercial Paper {0} is not {1}* | An Agio line names a paper that is not Received or Temporary Bounced ({1} shows Received), or an Agio Return line names one that is not Agio. No Arabic text; it appears in English on Arabic screens. | Check the paper's status. |
| *Please enter deduction 1 account sides* — «من فضلك أدخل الجوانب المحاسبية للاستقطاع الأول» | An agio line has deduction 1 and the term has no Subtraction1 pair (2 and 3 likewise). | See [Commercial Paper Document Terms](/modules/accounting/document-terms/acc-terms-commercial-papers). |
