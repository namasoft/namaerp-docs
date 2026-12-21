---
description: "How to change Arabic and English labels of screens, fields and actions with a Translation Overrider record, give a label different names per menu item, screen or company with a Translation Context, edit labels from the screen with Alt + Ctrl + T, and use the Export Translations window."
entities: [TranslationOverRider, TranslationContext]
menu: Basic → Settings → Translation Overrider
---
# Modifying Translations

Every label in the system — a field, a screen name, a page title, a group heading, an action button — comes with an Arabic and an English text. When a customer calls a field by a different name, or wants "Customer" to read "Client" everywhere, you do not need a new release: you record the change in a **Translation Overrider** record (**Basic → Settings → Translation Overrider**), and it replaces the shipped text.

Each line of a Translation Overrider names the label it changes and gives the new **Arabic** text, the new **English** text, or both; a language left empty keeps its shipped text. A record marked **Inactive** is ignored. Saving the record applies the change straight away, with no restart.

## Supported languages

Each line has an **Arabic** and an **English** column, and six more: **Language 3** to **Language 8**. Each of these holds the overrides of the [additional interface language](/platform/additional-ui-languages) whose **Translation Column** names it; a column no language uses is ignored. With **Use French Instead Of English** on, French overrides go in the **English** column.

## Translating screen names (singular and plural)

Every screen has two names: the singular one on the edit screen (*Sales Invoice*) and the plural one on the list screen (*Sales Invoices*). Both are changed from the same kind of line:

* **Singular**: choose the screen in **For Type**, leave **Id** empty, then fill in **Arabic** and **English**.
* **Plural**: choose the same screen in **For Type**, type `s` in **Id**, then fill in **Arabic** and **English**.

## Translating fields

A field is identified by its field ID, and how widely a new label applies depends on what else the line names:

* **Everywhere the field appears**: enter the field ID in **Id** and fill in **Arabic** and **English**.
* **On one screen only**: also choose that screen in **For Type**.
* **On several screens**: create an **Entity Type List** record holding those screens and choose it in the line's **Entity Type List** field.

## Different names per menu item, screen or company (Translation Context)

A **Translation Context** (**Basic → Settings → Translation Context**) limits a Translation Overrider to part of the system, so one field or screen carries a different name in each part: *Item Section* reads *Car Brand* for the cars company and stays *Item Section* for the others.

1. Create a Translation Context record. A code and a name are enough.
2. In the Translation Overrider, choose it in **Translation Context - translationContext**. The lines and the **Replacements** of that record then apply only where the context is active. A record with the field empty applies everywhere.
3. Choose the same context in one or more of these places:

| Screen | Field | The context is active on |
|---|---|---|
| **Menu Definition**, **Items** grid, and **Menu Update**, **Added / Modified Items** grid | **Translation Context** column | The menu item's own title, and the list and edit screens opened from that menu item |
| **Screen Modifier** | **Translation Context** | The list and edit screens that Screen Modifier changes. Ignored when **Use In Mobile and Tablet Devices** or **For Quick Creator View** is ticked |
| **Legal Entity** | **Translation Context** | Every screen of a user logged in to that company, and the messages the server writes for that user |

The system looks a label up in this order and takes the first text it finds:

1. The menu item's context.
2. The Screen Modifier's context.
3. The login company's context.
4. The records with no Translation Context.

Inside a context a label gets the text of a line of that context's records, matched by **For Type**, **Entity Type List** and **Id** as described above. A label with no such line gets the text it has outside the context with the context's **Replacements** applied: a replacement of `Item Section` by `Car Brand` renames every label containing *Item Section*, inside the context only.

* A screen reached without a menu item (a link in another record, a notification) has no menu item context: it uses the Screen Modifier's context, then the company's.
* A window opened over a screen uses the context of that screen.
* A user sees a change of the company's **Translation Context** at the next login.
* Menu item and Screen Modifier contexts apply in the web interface. Nama POS and the weight scale screens ignore every Translation Overrider that has a Translation Context.

## Editing translations from the screen itself (Alt + Ctrl + T)

Finding field IDs by hand is slow, so the system can collect them for you while you look at the screen you want to change.

* Press **Alt + Ctrl + T** to show an edit button next to each field and heading.
![Translation Button Screenshot](../ar/platform/images/translation-button.png)
* Clicking a button opens a box with two fields, Arabic and English.
![Translation Editor Screenshot](../ar/platform/images/translation-editor.png)
* The new text shows on the screen at once, but only temporarily — it is not saved anywhere yet.
* When you are done, choose **Export Translations** from the **More** menu to turn your changes into a Translation Overrider record.

## The Export Translations window

This window decides which of the changes you made on screen go into the record, and how each line identifies its label:
![Translation Export Screenshot](../ar/platform/images/translation-export.png)
* **Include Only Fields With Arabic Or English Translation**
  Include only the fields whose translation you changed.

* **Include Arabic Translations**
  Add the Arabic text to each line.

* **Include English Translations**
  Add the English text to each line.

* **Use Full Field ID**
  Write the full field ID on each line.

* **Add Entity Type**
  Fill **For Type** with the current screen, so the new labels apply on this screen only.

After choosing the options, click **Create Translation Overrider Record**. A Translation Overrider record opens holding the selected lines; fill in the remaining data and click **Save**, and the translations take effect immediately.
