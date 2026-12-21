---
description: "The buttons shared by every Nama ERP screen: the edit screen toolbar and its More menu, printing and the export dialog, the list screen toolbar, the buttons on a grid, and why a button can be missing."
---
# Buttons on Every Screen

Nama has hundreds of screens, and almost none of them have their own buttons. A sales invoice, an
employee file, a fixed asset and a maintenance request all sit inside the same frame, and that frame
carries the same three sets of buttons everywhere: a toolbar at the top of an edit screen, a toolbar
at the top of a list screen, and a small cluster of buttons on every grid inside a document.

Learn these once and you have learned the controls of every screen in the system. What changes from
screen to screen is not the buttons — it is which of them are switched on.

## The edit screen toolbar

Open any record and the toolbar sits directly above the tabs.

![The toolbar on a sales invoice edit screen](../../ar/platform/images/screen-buttons/edit-toolbar-en.png)

| Button | What it does |
|---|---|
| New | Clears the screen and starts a fresh record of the same type |
| Save | Saves and commits the record |
| Save And Continue | Saves and commits, then immediately starts a new blank record — the button to use when you are entering a batch of documents one after another |
| Duplicate | Opens a new, unsaved record pre-filled from the one in front of you |
| Draft | Saves the record without committing it, so you can come back and finish it later |
| Refresh | Re-reads the record from the server, throwing away unsaved edits |
| Print | Prints the record with its default printing form; with no form, prints the screen as a PDF ([details](/platform/reports/printing-form-wizard-guide#Straight-from-the-Print-button)) |
| Multi Printing | Opens the export dialog described below |
| Approval | Opens the approval case of a record that is waiting on someone's decision |
| Revised | Marks the record as revised — checked and sealed |
| Unrevise | Takes the last revision stamp back off. Appears beside Revised, on record types where revision is switched on |
| Tree View | Opens the records of this type as a hierarchy. Appears only on types that have a parent-child structure |
| Tooltips | Lists the tooltips defined for this screen. Appears only where someone has defined them |
| Ask AI | Opens the AI assistant on this record. Appears only when the AI module is licensed and the user is allowed to use it |
| List | Leaves the record and goes to the list of records of this type |
| Help | Turns the on-screen help messages on and off |
| Delete | Deletes the record, after a confirmation |
| First / Previous / Next / Last | Walks through the records of this type without going back to the list |
| Remove Filter | Clears the filter that narrowed down what First, Previous, Next and Last walk through |
| More | Opens the More menu |

The default keyboard shortcut of each button is listed under *Business Function Shortcuts* in
[Keyboard Shortcuts](/platform/everyday-tools/shortcuts).

A greyed-out button is not a fault. Draft is greyed on a **document** that has been committed before
— a document leaves draft behind for good, while a master file such as a customer or an item keeps
its Draft button after committing — Approval is greyed when nothing is waiting for a decision, and
Delete is greyed for a user whose permissions do not allow deleting the record. Apart from the
buttons the table marks as appearing only in some places, the toolbar always shows the same buttons
in the same order — it just dims the ones that do not apply right now.

::: tip The labels are optional
The words under the icons are a preference, not a fixed part of the toolbar. **Preferences → Show
toolbar labels** turns them off and leaves the icons alone, which buys back a row of vertical space
on a small screen. Every screenshot on this page has them switched on.
:::

## The More menu

Everything that did not fit on the toolbar lives behind More — and it is a long list, so the menu
opens with a search box at the top. Typing two or three letters is usually faster than scrolling.

![The More menu on an edit screen](../../ar/platform/images/screen-buttons/edit-more-menu-en.png)

The menu is assembled fresh every time you open it, in three layers. First come the standard items
that every record gets. Then come the actions that belong to this document type in particular — on a
sales invoice that means things like re-reading the order from the e-commerce site — followed by the
Show System Transaction items described below. Last come any custom reports your implementer
attached to this screen.

The standard items are worth knowing by name:

| Item | What it does |
|---|---|
| Errors | Re-opens the errors and messages of the current screen after you have dismissed them |
| Change Capabilities | Sets the view, update and usage security capability on this one record, overriding the entity-wide setting |
| Prevent Usage | Soft-deactivates the record: it stays in the system and in its old documents, but stops appearing in the pickers when someone creates something new — see [Preventing a record from being used](/platform/everyday-tools/prevent-usage) |
| Prevent Usage As From Doc | The narrower version — the record can still be selected normally, but can no longer be used as the source document another document is generated from — see [Preventing a record from being used](/platform/everyday-tools/prevent-usage) |
| Audit Trail / Record Detailed Audit Trail | Who changed this record, when, and what they changed — see [Audit trail](/platform/governance/audit-trail) |
| Compare Two Versions | Puts two saved versions of the record side by side |
| Set As Template | Turns the record in front of you into a defaults template, so new records of this type can start pre-filled from it — see [Default Values Templates](/platform/everyday-tools/default-values-templates) |
| DMS Documents Archive / Create Archive | The archived documents attached to this record, and a new one |
| Related Remarks / Create Remark | Free-text notes attached to this record. The same pair repeats for meeting remarks and for detailed remarks |
| Add To Agenda | Puts the record on your agenda as something to come back to |
| Import Records / Export Current | Bulk import into this screen, and export of the record you are looking at |
| Open Screen Modifier | Jumps to the layout editor for this screen — see [Screen Modifier](/platform/screen-modifier/) |
| Create Printing Form From This Screen | Starts a printing form built from the fields of the screen you are on |
| Add To / Remove From Current User Favourites | Puts the record in your own favourites menu |

If the record has been saved more than once, the standard items end with a short list of its recent
versions, so you can look at an older one without leaving the screen.

There is one more group that most users never see. A set of recovery items — recommit the record,
regenerate its accounting effects, regenerate its inventory effects, import into the current record,
show the internal field IDs — stays hidden until someone presses **Ctrl + Alt + X**, which is how
support switches them on for the session (see [Keyboard shortcuts](/platform/everyday-tools/shortcuts)). They are
repair tools for a record whose effects went wrong, not part of daily work, and they leave the menu
again as soon as the page is reloaded.

### Show System Transaction: the entries a document produced

"Where is the journal entry this invoice made?" is answered from the More menu, not from a report.
On any saved document that has an accounting effect, **Show System Transaction** opens the journal entry
the document produced in a window over the screen — accounts, amounts and dimensions, read-only. The
item only appears once the document has been saved; a new, unsaved document has nothing to show yet.

Stock documents that carry a cost get more than one. Alongside the journal entry, the menu lists one
**Show System Transaction** item for each cost entry the document produced — the receipt cost, the
issue cost, or the FIFO cost entry on a FIFO installation — each labelled with the kind of entry it
opens. Only entries that actually exist are listed, so a missing cost item means the document has not
produced that effect.

If the journal entry window opens empty, the document's accounting effect has not been produced yet.
A draft never produces one. For a saved document, effects are created in the background after the save, as a
[business request](/platform/background-processing/business-requests). Check its processing status
there before looking anywhere else.

The items are hidden from users whose [security profile](/platform/security/security-profiles) ticks
**Prevent View System Transaction** for that document type — which is why one user sees them and the
colleague next to them does not.

## Printing, and the export dialog

Print sends the record straight to its default printing form. **Multi Printing** stops first and asks
what you want instead.

![The export dialog](../../ar/platform/images/screen-buttons/print-as-dialog-en.png)

Four of the five choices produce a file — PDF, Word, Excel or PowerPoint. The fifth, *Send Email With
Report Result*, produces the same output but hands it to the mail dialog instead of downloading it,
which is the quickest way to get an invoice to a customer without saving a copy first.

The same button, with the same dialog behind it, sits on the list toolbar. There it works on the rows
you selected rather than on the record you are in.

## The list screen toolbar

The list screen carries its own toolbar, and about half of it is the same as the edit screen's.

![The toolbar on the sales invoices list screen](../../ar/platform/images/screen-buttons/list-toolbar-en.png)

New, Refresh, Print, Multi Printing, Delete and More mean exactly what they meant above, except that
they act on the rows you have ticked rather than on a single open record. **Print** with no row ticked
prints the rows of the current page; when the list has no printing form, it downloads the grid as a
PDF instead. The rest are the list's own:

| Button | What it does |
|---|---|
| Export To Excel | Sends the grid as it currently stands — your columns, your sort, your filters — to an Excel file |
| Revised / Unrevise | Seals or unseals every selected row in one go — see [Revise and unrevise](/platform/governance/revise-and-unrevise) |
| Sort Direction | Flips between ascending and descending. Right-click it to choose which fields the sort runs on |
| Filter and Sort | Opens the filter and sort panel. Its conditions take the same operators as a [Criteria Definition](/platform/automation-and-rules/criteria-definitions#Building-the-conditions), including Is One Of and Within Period. The **Pin Filters Slider** switch on the panel keeps it open: the list then always opens with the panel shown, and Filter and Sort answers *Filters Group Is Fixed* — «شريط الفلترة والترتيب مثبت». The browser remembers the switch |
| Tooltips | Lists the tooltips that run in this list; pick one to run it for the focused row. Appears only when a tooltip line has **Run In List View** ticked — see [Field Help and Tooltips](/platform/everyday-tools/field-help-and-tooltips) |
| Result Columns | Chooses which columns the grid shows |
| Auto Fit | Two buttons that look alike and do different things: the first stretches the columns to fill the window, the second sizes each column to the widest value in it |
| Remove Filter | Clears every filter at once and returns the list to its full contents |

Behind More on a list screen is a different set again, built around acting on a selection.

![The More menu on a list screen](../../ar/platform/images/screen-buttons/list-more-menu-en.png)

Delete Selected Records, Prevent Usage and Allow Usage all apply to the ticked rows. *Save selected
records if draft* commits a batch of drafts in one pass. The three export items are worth separating
in your head: **Export Selected** takes the ticked rows, **Export Page** takes the page you are
looking at, and **Export All Records** takes the whole result set. **Create List View Criteria** takes the filter
you have just built on the list and opens a new [Criteria Definition](/platform/automation-and-rules/criteria-definitions) in a pop-up, already carrying
that filter, already set to this entity type and already ticked as usable in list views — so the
search you assembled by hand becomes a named filter everyone can pick. With no filter set it answers
*"Please Specify Criteria"* and does nothing.

Each of these is covered in full — including what happens when one record in a selection refuses —
in [Acting on Several Records at Once](/platform/list-views/mass-operations).

## Buttons on a grid

Inside a document, every detail grid has its own small cluster of buttons at the right of its
heading.

![The buttons on a document's details grid](../../ar/platform/images/screen-buttons/grid-toolbar-en.png)

Reading from the left: find text inside the grid, add a line, copy the current line, copy the current
line many times over, delete the line, jump to a line by its number, the two auto-fit buttons, row
drag, column drag, view the sorted columns, and clear the grid's filters. Last comes **Print**, which
downloads the grid's lines, with the columns you can see, as a PDF file. It works only for users whose
security profile grants **Print Once** on that screen; for everyone else it is greyed out. The browser downloads the
PDF's Arabic-capable font from the internet the first time, so on a computer with no internet access the button answers
*Could not export to PDF, please check your internet connection and try again* — «تعذر التصدير إلى PDF، برجاء التحقق من الاتصال بالإنترنت والمحاولة مرة أخرى».

Multi Line Copy is the one people miss. It asks how many copies you want and makes them all at once —
if you are entering twenty lines that differ only in item code, filling in the first and copying it
nineteen times beats typing the rest from scratch.

The column menu and the right-click menu of every grid — detail grids, list screens and the selector
pop-up — end with **Copy Header**, which copies the column's title to the clipboard and confirms with
*Copied*.

Most of these have keyboard equivalents that are quicker once your hands are already on the grid;
they are listed under *Grid Shortcuts* in [Keyboard shortcuts](/platform/everyday-tools/shortcuts).

## Why a button is missing

When a button you expected is not there, it is almost always one of four reasons.

**Permissions.** Export, Import and the other security-controlled items of the More menu are each
tied to a capability, and a user who does not hold it does not see the item at all. Delete is the
exception: it stays on the toolbar, greyed out.

**The kind of record.** Tree View only appears on master files that actually have a hierarchy.
Revised and Unrevise only appear where revision has been switched on for that record type.

**The state of the record.** Discard Draft appears only on a record that has both been committed
before and has an unsaved draft on top of it. Revoke Approval Request appears only while an approval
is genuinely pending.

**A screen modification.** An implementer can add actions to a screen and hide the ones the customer
does not use. If a button is missing on one customer's system and present on another's, this is
usually why — see [Screen Modifier](/platform/screen-modifier/).
