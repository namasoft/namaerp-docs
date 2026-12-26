---
description: "Lead pipeline board: show the CRM Lead list as cards in one column per Lead Stage, move leads by dragging or Move to, and read the card colours."
entities: [CRMLead, CRMLeadStage]
menu: Customer Relationship Management → Marketing → CRM Lead
---
# Lead Pipeline Board

The pipeline board shows the [CRM Lead](/modules/crm/sales-pipeline/crm-leads) list as cards, in one column per [Lead Stage](/modules/crm/sales-pipeline/crm-lead-stages). Moving a card to another column changes the lead's stage.

## Open the board

1. Define the [Lead Stages](/modules/crm/sales-pipeline/crm-lead-stages#Set-up-the-stages).
2. Open the CRM Lead list and press **Board View** on the toolbar. The same button, now **List View**, returns to the list.

If more boards were added to the list, the button opens a menu; choose **Lead Stage**. To add boards, for example leads by status, see [List Boards](/platform/list-views/list-boards). That page also covers links to a board and the remembered choice.

The board shows the same leads as the list: the same criteria, quick filters, sorting and permissions apply. Print, export, delete, the **More** menu and the actions on ticked records, such as **Change Stage** and **Auto-Assign**, are hidden on the board. Return to the list to use them.

::: warning Board View is missing after an update
On a database that existed before this feature, regenerate the default screens of `CRMLead` and `CRMLeadStage`. The update that added support for several boards needs `CRMLead` regenerated again, and so do the ones that added the column totals and the reminder bell.
:::

## Columns

- Columns follow **Stage Order** and use the stage's **Color Code**. The number in the header is the count of all matching leads in the stage.
- Under the header is the total [Deal Value](/modules/crm/sales-pipeline/crm-lead-deal-details) of all matching leads in the stage, not only the cards loaded. Each currency has its own total. It is hidden when no lead has a deal value, when the column is collapsed, and from users who cannot see the field.
- Each column loads 25 leads. **Show more** loads the next 25.
- Press a column header to collapse or expand it. Stages of type *Won* and *Lost* start collapsed. The browser remembers the choice.
- An **Other** column appears first when some leads have no stage, or have a stage the user cannot see. Leads can be moved out of it, not into it.

## Cards

A card shows the lead's name, code, mobile, responsible employee, main product, deal value, days in the current stage and **Stage Due Date**. Press it to open the lead.

A bell shows that the lead has a [reminder](/modules/crm/sales-pipeline/crm-lead-reminders); hold the pointer over it to read the time and the reason. When the reminder is due, the bell turns red and the card shakes. *Won* and *Lost* columns show no bell.

The colour of the card's edge:

| Colour | Meaning |
|---|---|
| Green | The due date is not near, or the lead has no due date |
| Orange | The due date is near: the last quarter of the days allowed in the stage, and at least the day before the due date. For a stage of one day, the due date itself |
| Red | The due date has passed |
| Yellow | The stage type is *On Hold* |
| Grey | The stage type is *Won* or *Lost* |

## Move a lead

1. Drag the card to another column, or press the three dots on the card and choose the stage under **Move to**. On a touch screen, use **Move to**.
2. Write the **Stage Change Reason**. It is optional unless the stage has [Requires Change Reason](/modules/crm/sales-pipeline/crm-lead-stages#Set-up-the-stages); then OK stays disabled until you write it.
3. Press OK. Cancel leaves the lead where it was.

The lead is saved normally, so all the [stage rules](/modules/crm/sales-pipeline/crm-lead-stages#Movement-rules) apply and the move is written to the stage history. If the move is refused, the card returns to its column and the refusal is shown; see the [Lead Stages messages](/modules/crm/sales-pipeline/crm-lead-stages#Messages-you-may-see).

A user who cannot edit leads can open the cards but not move them.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *There are no columns to show. Define the stages first* — «لا توجد أعمدة لعرضها. عرّف المراحل أولا» | No Lead Stage is visible to the user and no lead matches the filters | Define the stages |
| *You must enter the reason* — «يجب إدخال السبب» | The stage requires a change reason | Write the reason |
