---
description: "Fields and Entities Settings grids that change how fields are drawn: display masks, field styles, rich text, text-to-link, colour fields, signatures and scanner input, seen after users sign in again."
entities: [GenericReferenceOverrider]
menu: Basic → Settings → Fields and Entities Settings
---

# Field Appearance and Input Widgets

A number is a number and a piece of text is a piece of text — but `1250000` and `1,250,000` are very different things to read at a glance, and a mobile number you can tap to dial saves a user from copying digits by hand. The seven grids on this page all deal with that difference. None of them changes what is **stored** in the database; they change how a field is **drawn** on screen and what tool the user gets to fill it in.

Because presentation is decided by the browser rather than the server, everything here lands in one place: the user's session.

::: warning Users must sign out and back in
All seven grids on this page are browser-side. After you save your changes, a user who is already signed in keeps seeing the old appearance until they **sign out and sign back in** (or force a hard reload of the page). This catches people out constantly — test your line in a fresh session before concluding it does not work.
:::

Every grid below starts with the same scope columns — **For Type**, **Entity List** and **On Field** — which decide *which* screens and *which* field the line applies to, and which are explained in full on the [overview page](/platform/fields-and-entities-settings/fields-settings-overview). The tables here repeat them briefly and then concentrate on the columns that are unique to each grid.

## Display Masks

Financial screens are read, not just filled in. A total of `1250000.5` is technically correct and practically useless — the eye has to count digits. A display mask solves this by formatting the value as it is drawn, while the number kept in the database stays exactly what it always was. Nothing is rounded, nothing is truncated; only the rendering changes.

The classic use is on document totals and grid amount columns. On a Sales Invoice, a mask of `##,#` on the net total turns `1250000` into `1,250,000`; a mask of `##.00` on a unit price forces two decimals so `12.5` shows as `12.50` and lines up with the rest of the column; a mask of `c` renders the value as currency.

| Column | What it does |
|---|---|
| For Type | The entity type the line applies to (for example Sales Invoice). |
| Entity List | A named list of entity types, so one line covers several at once. |
| On Field | The field ID to format, for example `netValue`, `details.quantity`. |
| Display Mask | The format string. Both the current screens and the older screens read this column. |

Display Masks is also the one grid on this whole screen with a **recursive wildcard lookup**. When the system needs a mask for `details.quantity` it tries, in order:

1. `details.quantity` — the exact field,
2. `details.*` — any field inside the `details` grid,
3. `*` — any field at all.

It walks this chain first through the lines that name the screen's entity type (in **For Type** or **Entity List**), and only then through the generic lines that name no type. The first line it finds wins, so a Sales Invoice line on `*` beats a generic line on `details.quantity`. That makes a single line with `details.*` in the On Field column enough to format **every** numeric column of that grid at once, which is usually what you want on a document with a wide detail grid. It also means a `*` line is a genuinely global default — use it deliberately, because it reaches every screen in the system.

::: tip Start narrow, then widen
Set the mask on one specific field first and confirm it renders the way you expect. Only then replace it with a `details.*` or `*` line. Debugging a wildcard that is quietly winning over the exact field you meant to change is far harder than building up from a single field.
:::

![The Display Masks grid](../../ar/platform/images/fields-settings/fields-settings-display-masks-grid-en.png)

## Field Styles

Some fields need a fixed look no matter who is typing in them. An item code that must always be captured in English capitals, left to right, is a good example: leaving it to the user's keyboard state produces a file full of `abc-100`, `ABC-100` and Arabic-typed lookalikes that never match. A password-like field that anyone can read over a shoulder is another. **Field Styles** pins those decisions to the field itself.

To force an English-only, upper-case, left-to-right code field on Item, add one line with For Type = Item, On Field = `code`, Text Direction = LTR, Fixed Input Language = English, Fixed Letter Case = Upper Case. From then on every user typing into that field gets the same result regardless of their own keyboard or interface language. To hide a sensitive value instead, set **Show As Password** on that field and it is drawn as asterisks.

| Column | What it does |
|---|---|
| For Type | The entity type the line applies to. |
| Entity List | A named list of entity types, so one line covers several at once. |
| On Field | The field ID to style. |
| Text Direction | Forces the field itself to read right-to-left or left-to-right (RTL / LTR). |
| Text Direction in Suggestion Menu (Search) | The direction of the type-ahead suggestion list under the field (RTL / LTR). |
| Text Direction in List Column | The direction of this field's column in list views and grids (RTL / LTR). |
| Fixed Input Language | Forces the input language to Arabic or English regardless of the user's keyboard. |
| Fixed Letter Case | Leaves the text as typed (All), or forces Lower Case or Upper Case. |
| Show As Password | Draws the value as asterisks instead of readable text. |
| Foreground Color | The colour of the text in the field. |
| Background Color | The colour of the field's background. |
| Disable Suggestion Provider | Switches off the type-ahead suggestion list for this field. |
| Do Not Go To Next With Enter(Big Text Only) | Pressing Enter keeps the cursor in this field instead of jumping to the next one. |

::: tip Typing the other language in a fixed-language field
A fixed input language is the default, not a lock. Sometimes a user really does need the other language: a customer's Arabic name with an English brand in the middle of it, for example. Pressing **Ctrl + Space** inside the field stops the fixed language, and the field then takes whatever language the keyboard is set to. Pressing **Ctrl + Space** again brings the fixed language back. The field also returns to its fixed language by itself as soon as the cursor leaves it, so the next time anyone enters it the setting applies again. A fixed letter case keeps working either way.

Alt + Shift is not used for this on purpose: Windows switches its own keyboard language on that shortcut, and the two would fight each other.

In the new interface, a small badge in the corner of the field (**ع** for Arabic, **EN** for English) shows that the fixed language is active while you type. It disappears when you press Ctrl + Space.
:::

**Disable Suggestion Provider** earns its place on fields where the suggestion list is either unhelpful — a free-text remarks field where past values are noise — or slow, because the underlying data is large enough that the type-ahead lookup makes typing feel sticky. **Do Not Go To Next With Enter** is for fields the user types several lines into: without it, Enter jumps to the next field and the user loses their place mid-sentence.

::: warning A line is used only when it sets one of eight columns
A line is kept only when it sets at least one of **Text Direction**, **Text Direction in Suggestion Menu (Search)**, **Text Direction in List Column**, **Fixed Input Language**, **Foreground Color**, **Background Color**, **Show As Password** or **Disable Suggestion Provider**. Any other line is discarded as a whole. **Fixed Letter Case** and **Do Not Go To Next With Enter** take effect only on a line that also sets one of those eight, so a line that only fixes the letter case does nothing. A line like that is a common cause of "I configured it and nothing happened".
:::

::: info Code fields are always left-to-right
Fields that hold code are always drawn left-to-right, because mixing directions makes a query unreadable: the SQL, expression and alias fields of the **Report Wizard**, **Printing Form Wizard** and **Data Source** screens, the expression and cell-name fields of the record import configuration, and the two mask columns of Display Masks. A generic Field Styles line does not change them.
:::

Do not confuse this grid with **Field Formats**, which lives on a different grid of the same screen: Field Styles is cosmetic and applied by the browser, while formats are rules **enforced when the record is saved**. If what you actually need is "this code must match a pattern or be rejected", see [Input Restrictions and Validation](/platform/fields-and-entities-settings/fields-settings-input-validation).

## Rich Text Fields

Long text fields are drawn as a plain box: whatever the user types arrives exactly as typed, with no headings, no bold, no lists. That is right for an internal note and wrong for text that ends up in a printed document — contract terms, a quotation preamble, a detailed item description that a customer will read.

Listing a long-text field here turns it into a formatted editor. The user gets a small toolbar and can apply bold, italic, lists, text colour and similar formatting, and the formatting is preserved when the text is printed.

| Column | What it does |
|---|---|
| For Type | The entity type the line applies to. |
| Entity List | A named list of entity types, so one line covers several at once. |
| On Field | The long-text field to turn into a rich-text editor. |

::: tip Choose the fields that get printed
The fields worth converting are the ones a customer or supplier eventually sees — terms and conditions, notes printed on the document, long descriptions. Internal remarks fields rarely benefit, and a formatting toolbar on a field nobody formats is just clutter.
:::

The HTML sheet field on the import configuration screen is an exception in the other direction: it is always a rich-text field whether or not anything is configured here.

## Text To Link Fields

A telephone number stored as text is just text — the user reads it, copies it, switches to another application and pastes it. The same is true of an e-mail address or a website. **Text To Link Fields** makes those values clickable, so a single tap starts the call, opens the mail client or opens the site.

The obvious candidates are the contact fields on master files: the mobile number on the Customer screen becomes a dial or WhatsApp action, and a website field on Supplier becomes a link that opens the address. This works both on edit screens and in grid and list-view columns, which is what makes it genuinely useful — a sales user can call straight from a customer list without opening each record.

| Column | What it does |
|---|---|
| For Type | The entity type the line applies to (for example Customer). |
| Entity List | A named list of entity types, so one line covers several at once. |
| On Field | The text field to turn into a link. |
| Link Type | What clicking does: **URL** opens the address, **Phone Number** offers a dial or WhatsApp action, **E-mail** opens the mail client. |

::: tip The value still has to be valid
The system turns the text into a link; it does not correct it. A mobile number captured with stray spaces or a missing country code produces a link that dials the wrong thing. If the data is inconsistent, pair this with a format rule on the same field — see [Input Restrictions and Validation](/platform/fields-and-entities-settings/fields-settings-input-validation).
:::

## Not Color Fields

This grid is the only one here that switches a feature **off** rather than on. Any text field whose value looks like a colour code — `#1A73E8` and similar — is normally drawn as a colour swatch, which is exactly right for a field that really does hold a colour, such as an item's colour attribute or a status highlight.

The problem is text that only happens to have that shape. A part number written as `#1A73E8`, a hashtag in a marketing field, an external reference from another system that starts with `#` — all of these are drawn as a block of colour, and the user can no longer read their own data. List the field here and it goes back to being shown as plain text.

| Column | What it does |
|---|---|
| For Type | The entity type the line applies to. |
| Entity List | A named list of entity types, so one line covers several at once. |
| On Field | The field that must **not** be rendered as a colour swatch. |

## Signatures

Collecting a signature on paper means printing the document, getting it signed, scanning it and attaching the scan — four steps and a delay of hours or days. This grid removes them. Point it at an attachment or binary field and the field's upload button becomes a **Sign** button: pressing it opens a drawing canvas that the user signs with a mouse, a finger or a stylus, and the drawing is stored in that field.

The natural example is a delivery note signed by the receiving customer on a tablet at the door. The driver opens the document, hands over the tablet, the customer signs, and the signature is on the record before the driver leaves.

| Column | What it does |
|---|---|
| For Type | The entity type the line applies to (for example a delivery document). |
| Entity List | A named list of entity types, so one line covers several at once. |
| On Field | The attachment or binary field that becomes a signature field. |
| Pixels Dimension \| Width | The width of the signing canvas, in pixels. |
| Pixels Dimension \| Height | The height of the signing canvas, in pixels. |
| Signature Line Width | The thickness of the pen stroke. |
| Background Image | An image drawn behind the signature — a ruled signing line, or a company frame. |
| ePad Ink | Captures the signature from a connected signature-pad device instead of the on-screen canvas. |

::: tip Size the canvas for the device
A canvas sized for a desktop screen is awkward on a phone, and a thin pen stroke drawn with a fingertip looks ragged. If signatures are collected on tablets, set a width and height that suit the tablet and increase the signature line width a little — a finger needs a thicker pen than a stylus.
:::

## Use Scanner In Fields

The same idea, applied to paper that already exists. Attachment fields normally open a file picker, which assumes the document has already been scanned and saved somewhere. If a scanner is connected to the user's machine, listing the field here gives it a **Scan** button wired straight to that scanner: the user puts the page in, presses Scan, and the result is attached without ever becoming a loose file on a desktop.

| Column | What it does |
|---|---|
| For Type | The entity type the line applies to. |
| Entity List | A named list of entity types, so one line covers several at once. |
| On Field | The attachment field that gets a Scan button. |
| Use Normal Upload By Default | Decides which of the two buttons is the primary one — the ordinary upload, or the scan. |

This grid supports the full wildcard chain, so a single line with `*` in the field column enables scanning on **every** attachment field in the system. That is often the right setting in an installation where paper arrives constantly and every user has a scanner; where only the archiving desk scans, a few targeted lines are tidier.

**Use Normal Upload By Default** is worth thinking about rather than leaving to chance: put the scan button first where most attachments come from paper, and leave normal upload first where most come from e-mail. Both buttons remain available either way — this only decides which one the user reaches without thinking.

The scanner application and its profile are not configured here; they are set in global configuration, on the [Attachments and Storage](/platform/global-config/global-config-attachments) page.

## Settings on this tab

Every grid and column this page covers, with its exact on-screen label in both languages, so you can find a setting by the name you see. The last column points to the section that explains it. The scope columns (For Type, Entity List, On Field and the like) are the same on every grid and are listed on the [overview page](/platform/fields-and-entities-settings/fields-settings-overview#Settings-on-this-tab).

| Field id | English label | Arabic label | Meaning |
|---|---|---|---|
| `displayMasks` | Display Masks | Display Masks | [Display Masks](#Display-Masks) |
| `displayMasks.displayMask` | Display Mask | Display Mask | [Display Masks](#Display-Masks) |
| `displayMasks.g2DisplayMask` | GUI 2 Display Mask | GUI 2 Display Mask | [Display Masks](#Display-Masks) |
| `fieldStyles` | Field Styles | Field Styles | [Field Styles](#Field-Styles) |
| `fieldStyles.textDirection` | Text Direction | اتجاه الكتابة | [Field Styles](#Field-Styles) |
| `fieldStyles.fixedInputLanguage` | Fixed Input Language | تثبيت لغة الإدخال | [Field Styles](#Field-Styles) |
| `fieldStyles.fixedLetterCase` | Fixed Letter Case | تثبيت حالة الحروف | [Field Styles](#Field-Styles) |
| `fieldStyles.suggestionDirection` | Text Direction in Suggestion Menu (Search) | اتجاه النص في قائمة المقترحات(البحث) | [Field Styles](#Field-Styles) |
| `fieldStyles.listColumnDirection` | Text Direction in List Column | اتجاه النص في العرض بالقائمة | [Field Styles](#Field-Styles) |
| `fieldStyles.showAsPassword` | Show As Password | إخفاء النص (كلمة مرور) | [Field Styles](#Field-Styles) |
| `fieldStyles.foregroundColor` | Foreground Color | لون الكتابة | [Field Styles](#Field-Styles) |
| `fieldStyles.backgroundColor` | Background Color | لون الخلفية | [Field Styles](#Field-Styles) |
| `fieldStyles.disableSuggestionProvider` | Disable Suggestion Provider | Disable Suggestion Provider | [Field Styles](#Field-Styles) |
| `fieldStyles.doNotGoToNextWithEnter` | Do Not Go To Next With Enter(Big Text Only) | عدم التحرك إلى الحقل التالي عند الضغط على انتر(Big Text Only) | [Field Styles](#Field-Styles) |
| `richTextFields` | Rich Text Fields | Rich Text Fields | [Rich Text Fields](#Rich-Text-Fields) |
| `textToLinkFields` | Text To Link Fields | الحقول النصية المحولة إلى روابط | [Text To Link Fields](#Text-To-Link-Fields) |
| `textToLinkFields.linkType` | Link Type | نوع الرابط | [Text To Link Fields](#Text-To-Link-Fields) |
| `notColorFields` | Not Color Fields | ليست حقول ألوان | [Not Color Fields](#Not-Color-Fields) |
| `signatures` | Signatures | Signatures | [Signatures](#Signatures) |
| `signatures.backgroundImage` | Background Image | صورة الخلفية | [Signatures](#Signatures) |
| `signatures.width` | Pixels Dimension \| Width | الأبعاد (بالبيكسيل) \| العرض | [Signatures](#Signatures) |
| `signatures.height` | Pixels Dimension \| Height | الأبعاد (بالبيكسيل) \| الارتفاع | [Signatures](#Signatures) |
| `signatures.signatureLineWidth` | Signature Line Width | عرض خط التوقيع | [Signatures](#Signatures) |
| `signatures.epadInk` | ePad Ink | ePad Ink | [Signatures](#Signatures) |
| `useScannerInFields` | Use Scanner In Fields | Use Scanner In Fields | [Use Scanner In Fields](#Use-Scanner-In-Fields) |
| `useScannerInFields.useNormalUploadByDefault` | Use Normal Upload By Default | استخدم التحميل العادي افتراضيًا | [Use Scanner In Fields](#Use-Scanner-In-Fields) |

## Related pages

- [Fields and Entities Settings — Overview](/platform/fields-and-entities-settings/fields-settings-overview) — the scope columns, how lines are matched, and when changes take effect.
- [Input Restrictions and Validation](/platform/fields-and-entities-settings/fields-settings-input-validation) — the enforced counterpart to these cosmetic settings, including Field Formats.
- [Field Icons](/platform/fields-and-entities-settings/fields-settings-field-icons) — adding icons to fields and buttons, another browser-side appearance setting.
- [Screen Modifier — Edit-Screen Modifications](/platform/screen-modifier/screen-modifier-edit-screen) — for moving, hiding or renaming a field rather than restyling it.
- [Appearance](/platform/global-config/global-config-appearance) — the system-wide fonts, colours and interface behaviour these settings sit on top of.
- [Attachments and Storage](/platform/global-config/global-config-attachments) — where the scanner application and attachment storage are configured.
- [Document Management](/platform/dms/) — where scanned paperwork with a physical shelf location and a borrowing history is registered; this is also where per-field allowed extensions matter most.
