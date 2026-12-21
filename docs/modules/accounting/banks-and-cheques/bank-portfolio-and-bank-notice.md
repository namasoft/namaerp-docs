---
description: "Bank Portfolio, Postponed Bank Portfolio, Postponed Portfolio Return and Bank Notice: which commercial papers each accepts, the status each sets, the header and line fields, the ledger entry, editing and deleting, and the messages that refuse a save."
entities: [BankPortfolio, BankNotice, PostponedBankPortfolio, PostponedPortfolioReturn]
menu: Banks → Cheques → Bank Portfolio
---

# Bank Portfolio and Bank Notice

The **Bank Portfolio** deposits received cheques at a bank account for collection, and the **Bank Notice**
records what the bank did with each paper: collected, temporarily bounced or finally bounced. Both are
under **Banks → Cheques** and need the `accounting-banks` licence. The paper statuses and the other paper
documents are on [Cheques & Financial Papers](/modules/accounting/banks-and-cheques/cheques-financial-papers);
the accounts each document moves are on
[Commercial Paper Document Terms](/modules/accounting/document-terms/acc-terms-commercial-papers).

## What each document accepts and sets

| Document | Papers accepted | Status after save |
|---|---|---|
| **Bank Portfolio** | Received direction, status **Received**, **Temporary Bounced** or **Postponed Portfolioed** | **Portfolioed** |
| **Postponed Bank Portfolio** | Received direction, status **Received** or **Temporary Bounced** | **Postponed Portfolioed** |
| **Postponed Portfolio Return** | Received direction, status **Postponed Portfolioed** (**Portfolioed** when the term has **Use with Bank Portfolio**) | **Received** |
| **Bank Notice** | A received paper in **Portfolioed**, **Agio** or **Endorsed**; an issued paper in **Issued** or **Endorsed** (also **Created** with the Accounting option **Allow Notice On Created Papers** `allowNoticeOnCreatedPapers`) | The line's **Bank Notice Type**: **Collected**, **Temporary Bounced** or **Finally Bounced** |

- With **Collected Cheques** (`termConfig.impliedCollection`) ticked on the term of one of the three
  portfolio documents, its papers go to **Collected** instead.
- Bills of exchange are refused on all four unless the Accounting option **Allow Dealing With Bill Of
  Exchange In Bank Portfolios and similar Documents** (`allowDealingWithBillOfExchange`) is ticked.
- After a bounce: a **Temporary Bounced** paper can go into a new Bank Portfolio or Postponed Bank
  Portfolio, be cancelled, or be partly paid. A **Finally Bounced** paper can only be partly paid (and not
  even that when the partial-payment term has **Prevent Save If Paper Status Is Finally Bounced**). See
  [Cheques & Financial Papers](/modules/accounting/banks-and-cheques/cheques-financial-papers).

## Header fields

| Field | Id | Rule |
|---|---|---|
| **Bank** | `bank` | The bank. |
| **Bank account** | `bankAccount` | The account the papers are deposited at. Every paper that already carries a bank account must carry this one (see the messages). A paper with no bank account takes this one on save. With the Accounting option **Bank Portfolio Always Change Paper Bank Account** (`bankPortfolioAlwaysChangePaperBankAccount`), the three portfolio documents skip the check and overwrite the paper's bank account; the Bank Notice always checks. |
| **Related Subsidiary** | `relatedSubsidiary` | Customer, Supplier, Employee, Safe or Account. When filled, copied to every line. A paper with no subsidiary takes it on save. |
| **Total** | `total` | Sum of the line values. Calculated. |
| **Installment doc** | `installmentDoc` | Bank Notice only: the Sales Invoice, Sales Replacement, Purchase Invoice or real-estate sales/collection document whose instalments the papers pay. |
| **Installment Lines** | `installmentLines` | Bank Portfolio and Bank Notice only. Updated on the instalments when the term has **Apply effects on installments**. |

## Line fields

| Field | Id | Rule |
|---|---|---|
| **Paper** | `lines.paper` | Required. One paper once per document. |
| **Value**, **Due Date**, **Concerned Party** | `lines.value`, `lines.dueDate`, `lines.concernedParty` | Copied from the paper on save; read-only. |
| **Currency**, **Rate** | `lines.currency`, `lines.rate` | Default to the paper's currency and rate (rate 1 when both are empty). |
| **Related Subsidiary** | `lines.relatedSubsidiary` | The entry's document subsidiary; empty → the header's. |
| **Line Subsidiary** | `lines.lineSubsidiary` | The entry's line subsidiary; empty → the paper's concerned party. |
| **Extra Expenses** | `lines.extraExpenses` | Bank Notice and Postponed Bank Portfolio only: the bank's charge on this paper, booked on the term's extra-expense pair. On the Bank Notice, **Percentage** (`lines.percentage`) = Extra Expenses × 100 ÷ Value. |
| **Bank Notice Type** | `lines.bankNoticeType` | Bank Notice only, required: **Collected**, **Temporary Bounced** or **Finally Bounced**. |
| **Description** | `lines.remarks` | Narration of this paper's entry lines; empty → the document's description followed by the paper code. |

## On save

1. Each line writes a status entry on its paper, dated with the document's value date; the paper's
   status becomes the latest entry's status.
2. The ledger entry is built from the term and processed in the background. The Bank Notice uses, per
   line, the tab of its Bank Notice Type, plus the extra-expense pair on every line.
3. A paper with an empty subsidiary, bank account or rate takes them from the document.

The value-date ordering rule and the duplicate-paper rule shared by every paper document are on
[Cheques & Financial Papers](/modules/accounting/banks-and-cheques/cheques-financial-papers).

## Editing and deleting

Removing a line, or deleting the document, removes the paper's status entry: the paper returns to the
status it had before this document, and the ledger entry is updated or deleted. Both are refused for a
paper that a later document has already moved (a Bank Notice after the portfolio, for example): undo the
later document first.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Commercial Paper {0} status should be one of the following: {1}* — «حالة الورقة التجارية {0} يجب أن تكون واحدة من الآتي: {1}» | A portfolio-document line names a paper outside the statuses that document accepts (table above). | Check the paper's status; move it with the right document first. |
| *Commercial Paper direction should be received* — «جهة الورقة التجارية يجب أن تكون واردة» | A portfolio-document line names an issued paper. | Portfolios take received papers only. |
| *Commercial Paper type should be cheque* — «نوع الورقة التجارية يجب أن يكون شيك» | The paper is a bill of exchange and **Allow Dealing With Bill Of Exchange In Bank Portfolios and similar Documents** is off. | Tick the option, or remove the paper. |
| *Bank Account in Commercial paper {0} is inconsistent with header bank account* — «الحساب البنكي في الورقة التجارية {0} غير متوافق مع الحساب البنكي في المستند» | The paper already carries a different bank account. | Use that bank account on the header, or split the papers into one document per bank account. |
| *Commercial Paper status should be portfolioed or agio* — «حالة الورقة التجارية يجب أن تكون في حافظة أو أجيو» | A Bank Notice line names a received paper whose status is not Portfolioed, Agio or Endorsed. | Put the paper in a portfolio (or discount it) first, then raise the notice. |
| *Commercial Paper status should be issued* | A Bank Notice line names an issued paper that is not Issued or Endorsed (or Created with **Allow Notice On Created Papers**). No Arabic text; it appears in English on Arabic screens. | Issue the paper first, or tick the option for created papers. |
| *Cannot Edit or Delete Commercial Paper {0} because another process is made to it* — «لا يمكن حذف أو تعديل على الورقة التجارية {0} لكونها مستخدمة في عملية تالية» | A portfolio document is being deleted, or one of its papers removed, after a later document moved that paper. | Delete or edit the later document first. On the Bank Notice the same case reads *Cannot Delete Commercial Paper {0} because another process is made to it*. |
| *Collect Account Sides are not Set* | The Bank Notice term has no first pair for the line's notice type. | See [Commercial Paper Document Terms](/modules/accounting/document-terms/acc-terms-commercial-papers#Bank-Notice). |
