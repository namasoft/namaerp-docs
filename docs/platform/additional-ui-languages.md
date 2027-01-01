---
description: "How to add French, Urdu, Turkish, Chinese, Hindi or Bengali as extra interface languages beside Arabic and English: the Additional Languages grid in Global Configuration, the language menu, the Name 3 to Name 5 fields and their translation columns."
entities: [ConfigEntry, TranslationOverRider]
---
# Additional Interface Languages

Nama always has an Arabic and an English interface. Any of these languages can be added:
French, Urdu, Turkish, Chinese (Simplified), Hindi and Bengali. Each one has its own translations, its own record
names and its own column for translation overrides.

## Adding a language

Add a line to the **Additional Languages** grid on the **General** tab of
[Global Configuration](/platform/global-config/global-config-general). Users see the change after they
reload the page.

| Column | Values | Meaning |
|---|---|---|
| **Language** | French, Urdu, Turkish, Chinese, Hindi, Bengali | The language. Each language can be added once. |
| **Base Language** | Arabic, English | The language it falls back to. Text with no translation in this language shows in the base language. Wherever the system behaves differently for Arabic and English, this language behaves like its base language. |
| **Translation Column** | Language 3 to Language 8 | The column of the [Translation Overrider](/platform/translations) lines that holds this language's overrides. Each column can be used once. |
| **Name Field 1** to **Name Field 5** | Name1, Name2, Name 3, Name 4, Name 5 | The names to show for a record in this language, in order: the first one that is filled in on the record is shown. Name Field 1 is required. A name can appear once per line, and the line must include Name1 or Name2. Lines can share a name field. |

- The grid takes at most six lines.
- The text direction is fixed per language: Urdu is right to left; the others are left to right. The base language does not change it.
- **Use French Instead Of English** must be off while the grid has lines. With it on, French works as
  if it were a single line: base language English, names Name2 then Name1, overrides in the **English**
  column of the Translation Overrider.

Name1 is the Arabic name and Name2 the English name. An Urdu line based on English could use the
names `Name 4, Name2`: records show their Urdu name when Name 4 is filled in, and their English name
otherwise.

## Name 3, Name 4 and Name 5

Every master file (items, customers, suppliers, accounts and the rest) has three extra name fields:
Name 3, Name 4 and Name 5. They are empty until someone fills them in; nothing copies a name into them.

A name field that a line of the grid uses:

- appears on master file screens after the English name, titled with the name of the language that
  uses it, for example «اردو» (several names joined by `/` when several languages use it). Screens show it only after they are rebuilt: run **Regenerate UI**, or
  **Regenerate Screens** from a [Screen Modifier](/platform/screen-modifier/screen-modifier-overview#Making-your-changes-take-effect).
  Saving Global Configuration with a changed set of name fields warns about this.
- is searched by the search bar at the top of the page, by list view searches, and by the suggestions
  and search dialog of reference fields.
- is a hidden column in list views.

A name field that no line uses stays off the screens and out of searches.

## Choosing the language

Once the grid has a line, the language button on the top bar and on the login page opens a menu of
Arabic, English and the added languages. Each language is listed in its own name: عربي, English,
Français, اردو, Türkçe, 中文. Without added languages the button switches between Arabic and English.

The browser remembers the choice. At login, a user whose **Preferred Language** is set gets that
language, unless the chosen language is based on it: an Urdu line based on English stays in Urdu for a
user whose preferred language is English. A page opened with a language that is not configured shows
in Arabic.

## Which text is shown

A label in an added language comes from, in order:

1. the language's column on an active [Translation Overrider](/platform/translations) line;
2. the translation shipped with Nama for that language;
3. the base language text.

## What stays in Arabic and English

- Printed reports take record names from the Arabic and English names.
- The POS, the customer portal, email templates and e-invoices use Arabic and English only.
- The Nama Mobile app has all six languages, chosen in the app's own settings and not from the Additional
  Languages grid. Record names and server messages stay in Arabic and English there; see
  [Nama Mobile App — Settings](/modules/mobile/mobile-application-guide).
- The on-screen translation editor (**Alt + Ctrl + T**) and **Export Translations** fill the Arabic and
  English columns only; enter Language 3 to Language 8 on the Translation Overrider lines by hand.

## Messages you may see

These appear when Global Configuration is saved.

| Message | Why | What to do |
|---|---|---|
| *Uncheck {0} before adding additional languages, French can be added as one of the additional languages* — «ألغِ اختيار {0} قبل إضافة لغات إضافية، ويمكن إضافة الفرنسية كإحدى اللغات الإضافية» | **Use French Instead Of English** is on and the grid has lines. | Turn the option off and add French as a line. |
| *You can add at most {0} additional languages* — «يمكن إضافة {0} لغات إضافية على الأكثر» | The grid has more than six lines. | Remove a line. |
| *The language {0} is repeated at line {1}* — «اللغة {0} مكررة في السطر {1}» | Two lines have the same language. | Keep one line per language. |
| *The translations column {0} is repeated at line {1}* — «عمود الترجمات {0} مكرر في السطر {1}» | Two lines use the same Translation Column. | Give each line its own column. |
| *The name field {0} is repeated in the same line* — «حقل الاسم {0} مكرر في نفس السطر» | One line lists the same name twice. | List each name once. |
| *The name fields must include name1 or name2, so records without the extra name still show a name* — «يجب أن تتضمن حقول الاسم name1 أو name2 حتى يظهر اسم للسجلات التي ليس لها الاسم الإضافي» | The line lists only Name 3 to Name 5. | Add Name1 or Name2 after them. |
| *The name fields used by the additional languages changed, regenerate the default UIs so the screens show them* — «تغيّرت حقول الاسم التي تستخدمها اللغات الإضافية، أعد توليد الشاشات الافتراضية حتى تظهر فيها» | A warning: the set of Name 3 to Name 5 fields in use changed. | Run **Regenerate UI**. |
