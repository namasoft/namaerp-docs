---
entities: [ScreenModifier]
menu: Administration → Display Customization → Screen Modifier
---
# Screen Modifier — Edit-Screen Modifications

This page covers everything you can change about an **edit screen** — the screen a user opens to view or enter a single record. If you are working on list views or selector pop-ups instead, see [List View & Selector Pop-up](/platform/screen-modifier/screen-modifier-list-and-search.md).

An edit screen is built from **pages** (the tabs across the top), and each page holds **blocks**. A block is one of: a **group** of header fields, a **grid** of detail lines, an **actions** block of buttons, or a special block such as the discussion area, an embedded report, or a dashboard. Almost every collection below targets one of these building blocks.

::: tip
Most of these changes are far easier to make visually. The [Visual Layout Editor](/platform/screen-modifier/screen-modifier-visual-editor.md) lets you add, move, rename and delete pages, groups, grids, fields and actions by hand and writes the result back into the same collections described here. Use the tables below when you want to understand exactly what each option does, or when you prefer to fill the record directly.
:::

Throughout this page, anywhere you are asked for a field, you enter its **field id** (the property path, such as `lines.item` or `customer.name`), not its on-screen label. Most of these fields offer suggestions as you type, scoped to the type(s) in *For Type* / *For Type List*.

![The Screen Modifier screen and its tabs](../../ar/platform/screen-modifier/images/screen-modifier-full-en.png)

## Working with pages (tabs)

| Collection | What it does |
| --- | --- |
| **Added Pages** | Adds new, empty pages (tabs) to the screen that you can then fill with groups and grids. |
| **Removed Pages** | Hides existing pages. You pick the page by its id, suggested from the screen's current pages. |
| **Reorder Pages** | Changes the order pages appear across the top of the screen. Add one line per page you want to move: pick the **page** and give it its **new position number**; pages you don't list keep their existing order. |

## Groups of header fields

A *group* is a titled box of header fields (such as "Basic Data" or "Notes").

| Collection | What it does |
| --- | --- |
| **Add Groups** | Adds a new group to a page. You give it an Arabic and English title, choose the page it lives in, and set its order among the other blocks; you can also set the default field layout for the fields you place in it. |
| **Modified Group Fields** | Changes the fields *inside* an existing group — which fields appear, their order, and the group's title. You identify the group by its title (suggested from the screen) and place the modifier relative to an existing field. |

## Grids of detail lines

A *grid* is the table of detail lines on a document — invoice lines, journal entry lines, and so on.

| Collection | What it does |
| --- | --- |
| **Add Grids** | Adds a new detail grid to a page, with its own Arabic/English title, width, visibility, page and order. |
| **Modified Grid Fields** | Changes the **columns** of an existing grid — which columns show, their order, and where they sit relative to an existing column. |

::: tip
When adding a grid column that points at a reference (for example `lines.account`), you can also surface that reference's **code**, **name** or **image** as separate columns. See *Reference columns* in [List View & Selector Pop-up](/platform/screen-modifier/screen-modifier-list-and-search.md#Reference-columns-code-name-and-image), where the same `.code` / `.name` / `.image` suffixes apply.
:::

## Hiding fields and actions

| Collection | What it does |
| --- | --- |
| **Removed Fields** | Hides individual fields from the screen. Enter each field's id (suggested as you type) and, optionally, the page it is on. |
| **Removed Actions** | Hides toolbar/menu buttons (actions) you do not want users to see. You pick the action from the list of the screen's available actions. |

## Discussion-block options

Most screens carry a **discussion** block — the area at the bottom of the record where users add notes, attachments and reference links. Each note can also carry two general-purpose **date** fields and two **time** fields (Date 1 / Date 2, Time 1 / Time 2) for recording things like a follow-up date or a call time alongside the note. Without listing individual fields, you can switch off parts of the block directly on the modifier:

- **Remove Discussion Field** — hides the free-text discussion field.
- **Remove Discussion Attachment 1 … 4** — hides each of the four attachment slots.
- **Remove Discussion Reference 1 … 2** — hides each of the two reference links.
- **Remove Discussion Date 1 / Date 2** — hides each of the two date fields.
- **Remove Discussion Time 1 / Time 2** — hides each of the two time fields.

You can also control how much room the note itself takes up with **Discussion Field Layout**:

- **Normal** — a compact box that shares its row with a neighbouring field.
- **Spanned** — a full-width box on a single, compact line.
- **Spanned 2** *(the default)* — a full-width, taller box, giving users more visible room to read and type longer notes.
- **Alone** — the box sits on its own row with nothing beside it, while keeping the compact width of *Normal*.

All of these switches sit together in the **Modified Discussion Fields** group, on the modifier's **Modified Group Fields** page. For example, to stop users adding references or attachments under the notes on the Sales Invoice screen:

1. Open (or create) the Screen Modifier for the type — here `SalesInvoice`.
2. On the **Modified Group Fields** page, find the **Modified Discussion Fields** group.
3. Switch on the parts you want to hide — say **Remove Discussion Reference 1**, **Remove Discussion Reference 2** and the four **Remove Discussion Attachment** switches.
4. Save the modifier, then run **Regenerate GUI For Applicable Types Only** (or **Regenerate Screens**) — see [Making your changes take effect](/platform/screen-modifier/screen-modifier-overview.md#Making-your-changes-take-effect).

Reopen a Sales Invoice: the discussion block now shows only the parts you left switched off.

## Action Authorities — adding buttons

The **Action Authorities** collection — the tab is labelled **Notifications** on screen — lets you add buttons to a screen beyond hiding existing ones. Each line is one button, and what it does depends on which column you fill in: run a **report** (with its parameters fed from fields on the record), run an **entity flow** or a **notification**, open a **bulk edit** from a list, or — the most open-ended of them — open a **link built from the current record**, including a link that opens a **new, pre-filled record** on another screen.

That collection is large enough to have its own page: **[Adding Buttons to a Screen](/platform/screen-modifier/screen-modifier-action-buttons.md)** covers every column, where the button can be placed, and a worked example of a button on the customer file that opens a sales invoice with the customer already filled in.

## Formulas — composite header fields

The **Formulas** collection (the **Composite Fields** grid on the **Composite Fields Definition** page) builds a **composite field**: one slot in a header group that shows up to **ten** existing fields side by side. Each line is placed in a group like a **Modified Group Fields** line, then names the first … tenth field, each with a **Percentage** (its share of the slot's width) and, when **Show Titles** is ticked, a **Title Percentage** for its label; **Put Label After Widget** puts each label after its field. Each field keeps its own value and behaviour — nothing is calculated. This is the way to fit several short fields, such as a code and a name, on one row.

## Embedded Records Editor

The **Embedded Records Editor** lets the user edit a *referenced* record directly inside the host screen, instead of opening it separately. On each line you choose:

- the **Entity Type** of the record to edit, and the **Edited Object Source Type**: *From Field* edits the record that a reference field on the host record points at — you name that field in **Edited Object Field**, which is then required — while *Always Create New* gives a new record of that type,
- the **view name** (layout) to use for the embedded editor, and **View Only** to show it without editing,
- an optional **default-values template** to pre-fill a new embedded record,
- and the page the embedded editor appears on.

For example, on a Sales Order you could embed the customer's edit screen so a clerk can update the customer's data without leaving the order.

One view name does something different: with the entity type set to **Technician Appointment**, the view **TechnicianAppointmentCreator** embeds the technician booking calendar for the open document instead of an edit screen — see [the calendar embedded in the document](/modules/crm/technician-appointments/crm-technician-appointment-calendar.md#The-calendar-embedded-in-the-document).

## In-screen reports and dashboards

You can surface analytics and printouts right inside an edit screen:

| Collection | What it does |
| --- | --- |
| **Page Reports** | Embeds a report on a page, with its parameters driven by fields from the current record. |
| **Page Dashboards** | Embeds a dashboard on a page, again with its parameters fed from the record's fields, so the charts reflect the open record. |

An embedded dashboard sits in a frame of fixed height, and the **Size** column of its Page
Dashboards line sets that height: from **1-Tiny** (100 px) through **5-Large** (500 px, also used
when Size is empty) to **7-XXLarge** (900 px). The frame does not grow to fit the dashboard; when
the widgets need more room they scroll inside it. So to make an embedded dashboard taller, raise
**Size**. Raising the dashboard's own row settings makes its widgets taller than the frame and
adds a scroll bar. Every value, and how the frame is shared among the widgets, is in
[Dashboards embedded in a record screen](/platform/bi/bi-module-technical-reference.md#Dashboards-embedded-in-a-record-screen).

## Fill Fields From Column

The **Fill Fields From Column** grid, on the modifier's **Search View Modify** page, copies a value from a selector pop-up into the screen the pop-up was opened from. It goes on the modifier of the type being picked — Customer, say. Each line names a display column of that type's selector pop-up (**Column**), the reference field on the other screen that opens the pop-up (**Field That Will Be Searched In**, for example `customer`), optionally that screen's type or type list, and the field on that screen that receives the value (**Field That Column Will Be Copied To**). When the user picks a record in that reference field, Nama copies the column's value into the target field — a lightweight way to default one field from another without custom code.

## Moving blocks between pages

The **Blocks** grid, on the modifier's **modified Blocks** page, works on whole blocks. Each line names a block on its **From Page** by its title or position (**Block title/Order**) and sets an **Effect Type**: **Move** takes the block to **To Page** at position **Block Order**, **Copy** puts a copy there and leaves the original in place, and **Delete** removes the block. With **To Page** empty the block stays on its own page, and with **Block Order** empty it keeps its position. The same line can also give the block a new Arabic or English title, an icon and a size. This is handy for reorganising a busy screen — for example, pulling the attachments group onto its own tab. The discussion block and the [Gallery](/platform/documents-and-records/file-gallery) have no title of their own to name them by: write `discussions` or `gallery` in **Block title/Order**.

## Adding the Discussions or Gallery block

The **Add Blocks** grid, under the **Blocks** grid on the same **modified Blocks** page, adds the discussion block or the [Gallery](/platform/documents-and-records/file-gallery) to the screen.

| Column | What it does |
|---|---|
| **Block Type** | **Discussions** or **Gallery**. Required. |
| **Page Number** | The page (tab) that gets the block: its number or its page id, as in **From Page** of the Blocks grid. Required. |
| **Order** | The block's position on that page; 1 is the first. Required. |
| **Arabic Title / English Title** | The block's title. Both empty: the default title (**Discussions** / **Gallery**). One of them empty: that language shows the default title. |

- A modifier takes one row per block type. A second row of the same type is refused: *The block {0} is added more than once* — «البلوك {0} مضاف أكثر من مرة».
- A row is skipped when the screen already has that block on any page, for example the Gallery that Customer, Employee, Supplier, Remark, Detailed Remark and Meeting Remark have out of the box. A screen never gets a second copy; to move or rename an existing block, use the **Blocks** grid above.
- A **Discussions** row is also skipped when an **Add Discussion To** line in [Fields and Entities Settings](/platform/fields-and-entities-settings/fields-settings-record-behaviour#Add-Discussion-To) reaches the screen: that line places the block.
- The **Add Blocks** grid runs after the **Blocks** grid of the same modifier. A modifier that deletes the default Gallery with the Blocks grid and has a Gallery row here therefore ends with a new Gallery at the row's position.

Save the modifier, then run **Regenerate GUI For Applicable Types Only** (or **Regenerate Screens**) — see [Making your changes take effect](/platform/screen-modifier/screen-modifier-overview.md#Making-your-changes-take-effect).

## See also

- **[Overview & Concepts](/platform/screen-modifier/screen-modifier-overview.md)** — applicability, Modify vs. Copy, priority, and how to make changes take effect.
- **[Visual Layout Editor](/platform/screen-modifier/screen-modifier-visual-editor.md)** — do all of the above by dragging on a canvas.
- **[List View & Selector Pop-up](/platform/screen-modifier/screen-modifier-list-and-search.md)** — for changes to lists and search pop-ups.
