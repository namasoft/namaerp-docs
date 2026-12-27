---
description: "Show any list screen as a board of cards: create a List Board Config, add it to List Boards in the Screen Modifier, choose columns, colours and card fields, and allow moving cards."
entities: [ListBoardConfig, ScreenModifier]
menu: Administration → Display Customization → List Board Config
---
# List Boards

A board shows a list screen as cards, in one column per value of a chosen field: sales orders by department, employees by marital status. A list can have several boards.

The [CRM Lead list](/modules/crm/sales-pipeline/crm-lead-board) has a built-in board, **Lead Stage**, that needs no setup. Boards added here appear after it.

## Set up a board

1. Create a **List Board Config** under **Administration → Display Customization → List Board Config**. **For Type** and **Columns Field** are required. A field box suggests the possible fields; open the suggestions with the Down arrow.
2. Open a [Screen Modifier](/platform/screen-modifier/screen-modifier-overview) that applies to the same type and has **Activate** ticked. On its **List View Modification** page, add the config to the **List Boards** grid, one line per board, in the order users should see them.
3. Save, then run **Regenerate GUI For Applicable Types Only**. Repeat this step after every change to the config, its name or the grid; see [Making your changes take effect](/platform/screen-modifier/screen-modifier-overview#Making-your-changes-take-effect).

If several active Screen Modifiers add boards to the same list, the boards of all of them appear.

## List Board Config fields

Only header fields can be used, including fields inside a group such as `contactInfo.address.street`.

| Field | Effect |
|---|---|
| **For Type** `forType` | The type whose list gets the board |
| **Columns Field** `columnField` | The field whose values are the columns. A reference field (one column per record) or a fixed list such as Status |
| **Columns Order Field** `columnOrderField` | Reference columns only: the field of the referenced file that orders the columns. Empty: the order of **Board Columns**, then the code |
| **Columns Color Field** `columnColorField` | Reference columns only: the field of the referenced file that holds the colour. Empty: the record's own **Color Code** |
| **Allow Moving Cards** `allowMovingCards` | Off by default: the board is for viewing only. On: moving a card changes the **Columns Field** of the record. Refused for a field the system maintains |
| **Change Reason Field** `changeReasonField` | A text field. When set, moving a card opens a box for an optional reason, saved in this field. When empty, the card moves without a box |
| **Entered On Field** `enteredOnField` | A date field. The card shows the number of days since it |
| **Due Date Field** `dueDateField` | A date field. The card shows it, and it sets the colour of the card's edge |
| **Reminder Time Field** `reminderField` | A date field, with or without a time. The card shows a bell while it is filled. Once the time has passed, the bell turns red and the card shakes until the field is emptied or given a later time. A date without a time is due from the start of that day |
| **Reminder Reason Field** `reminderReasonField` | A text field. Its text appears with the time when the pointer is over the bell. Needs **Reminder Time Field** |
| **Board Columns** `boardColumns` | Optional. **Column Value**: the code of the record, or the value of the fixed list. The order of the lines is the order of the columns. **Color Code** and **Start Collapsed** apply to that column. Values without a line still appear, after the others |
| **Card Fields** `cardFields` | The fields shown on the card, after its name and code |

## Columns

- **Colour**, first one found: the colour in **Board Columns**; for a reference, **Columns Color Field**, then the record's **Color Code**; for a fixed list, the value's colour. The colour and icon of a fixed-list value are the ones in [Icons and Colours](/platform/fields-and-entities-settings/fields-settings-field-icons#Enum-Icons).
- The number in the header counts all matching records. Each column loads 25 cards; **Show more** loads the next 25.
- Press a column header to collapse or expand it. The browser remembers the choice.
- Reference columns stop at 50. Records with no value, with a value the user cannot see, or beyond the 50 columns are in a first column named **Other**. Cards can be moved out of it, not into it.

## Use a board

- With one board, **Board View** on the list toolbar opens it, and **List View** returns to the list. With several, the button opens a menu of their names, and shows the name of the open board.
- The address of the page changes with the view. Back and Forward move between views, and a copied link opens the same board. A link without a board opens the user's last choice in that browser.
- The criteria, quick filters, sorting and permissions of the list apply. Print, export, delete, the **More** menu and the actions on ticked records are hidden on the board.
- Fields hidden from the user by the security profile are not shown on the cards.

The colour of the card's edge:

| Colour | Meaning |
|---|---|
| Grey | The config has no **Due Date Field** |
| Green | The due date is not near, or is empty |
| Orange | The due date is near: the last quarter of the days between **Entered On Field** and the due date, and at least the day before it. Without **Entered On Field**: the day before the due date, and the date itself |
| Red | The due date has passed |

## Move a card

Drag the card to another column, or press the three dots on it and choose the column under **Move to**. On a touch screen, use **Move to**.

The record is saved and committed as if the user had edited it: validations, entity flows and approvals apply. If the save is refused, the card returns to its column and the message is shown. A user who cannot edit the type can open cards but not move them.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *The field {0} can not be used here* — «لا يمكن استخدام الحقل {0} هنا» | The field does not exist in the type, is in a grid, or has the wrong kind, for example a number as the **Columns Field** | Choose one of the suggested fields |
| *Cards can not be moved because the system maintains the field {0}* — «لا يمكن نقل البطاقات لأن النظام هو الذي يحدّث الحقل {0}» | **Allow Moving Cards** is on and the **Columns Field** is a system field | Untick it, or choose another field |
| *This field is used only when the columns are records. Set the order and colors of a fixed list in the board columns* — «يستخدم هذا الحقل فقط عندما تكون الأعمدة سجلات. حدد ترتيب القائمة الثابتة وألوانها في جدول الأعمدة» | **Columns Order Field** or **Columns Color Field** is filled for a fixed list | Clear it and use **Board Columns** |
| *The column {0} is repeated* — «العمود {0} مكرر» | Two **Board Columns** lines have the same value | Delete one |
| *{0} is not a possible value of the field {1}* — «{0} ليست من القيم الممكنة للحقل {1}» | A **Column Value** is not in the fixed list, or no record has this code | Correct the value |
| *The list board config {0} is not for the type {1}* — «إعدادات لوحة القائمة {0} ليست للنوع {1}» | The Screen Modifier is for another type | Choose a config whose **For Type** matches |
