---
entities: [ConfigEntry]
menu: Administration → Settings → System Settings
---

# General

The General tab holds the settings that don't belong to any one business area but shape how numbers, dates and text look everywhere: which interface languages there are, how many decimal places a rate carries, how a Hijri date is written, and what the three item measure fields mean.

![General tab](../../ar/platform/global-config/images/gc-general-en.png)

## Language and regional settings

**Use French Instead Of English** `value.info.useFrenchInsteadOfEnglish` — Adds French as an interface language, based on English. It must be off while **Additional Languages** has lines; [Additional Interface Languages](/platform/additional-ui-languages) explains how it behaves.

**Additional Languages** `value.info.additionalLanguages` — Up to three more interface languages beside Arabic and English, chosen from French, Urdu, Turkish, Chinese, Hindi and Bengali. The columns and rules are on [Additional Interface Languages](/platform/additional-ui-languages).

**Audio Speech Context Language** `value.info.audioSpeechContextLanguage` — When a user dictates into a field instead of typing, the speech service needs to know which language and accent to expect. The choices are Egyptian Arabic, Saudi Arabic, Kuwaiti Arabic, US English and French. Picking the variant your users actually speak makes a noticeable difference to recognition accuracy.

**Added Hours To Time (Time Zone Diff)** `value.info.addedHoursToTime` — A fixed number of hours added whenever the system stamps the current time. This exists for the common case where the database server sits in one time zone and the business operates in another: rather than move the server, you shift the clock the application sees. Enter `3` if the business runs three hours ahead of the server, or `-2` if it runs two hours behind. Because it affects every "now" the system records, set it once at implementation and leave it alone.

**Always Ensure Time Zone** `value.info.alwaysEnsureTimeZone` — The time zone this database belongs to, such as `Africa/Cairo` or `Asia/Riyadh`. Press the down arrow in the field, or double-click it, to pick from the list. Once it is filled in, a server that runs in any other time zone shows a critical error at login and refuses every save until its own time zone is corrected; Global Configuration itself can still be saved. The field accepts only the zone the current server is running in, so set the server first. It does not take **Added Hours To Time** into account. [Server Time Zone](/getting-started/server-time-zone) explains how to set the zone of a server and what the option protects against.

## Numbers and decimal places

Nama stores amounts at full precision; these three settings control how many fractional digits are *kept and shown* for the three kinds of numbers that usually need more than two.

**Default Display Decimal Places** `value.info.defaultDisplayDecimalPlaces` *(default 5)* — Used for a decimal field that doesn't declare its own precision.

**Percentage Fractional Decimal Places** `value.info.percentageFractionalDecimalPlaces` *(default 5)* — Applies to every percentage field: discount and tax percentages, contracting assay percentages, point-of-sale percentages. Five places sounds generous, but percentages are usually intermediate values that get multiplied by large amounts, so the extra digits stop rounding errors from accumulating.

**Rate Fractional Decimal Places** `value.info.rateFractionalDecimalPlaces` *(default 5)* — Applies to exchange-rate fields. Currencies with a large ratio to the base currency need the precision.

**Do Not Use Today and Yesterday in List Views** `value.info.doNotUseTodayAndYesterdayForDates` — By default a date within the last day or two is displayed as the words "Today" or "Yesterday", which reads well but hides the actual date. Turn this on when users need to see the real date everywhere — typically in operations where documents are compared by date all day long.

## Hijri date format

These options decide how a Hijri date is written when Nama writes one out — for example through the Tempo expression `$asHijriString` in printed text and messages (see [Hijri Table](/admin/hijri-table)).

**Day Position** / **Month Position** / **Year Position** `value.info.hijriFormat.dayPosition`, `...monthPosition`, `...yearPosition` — Each part is placed First, Second or Third. The defaults give day-month-year; set day to Third and year to First for the year-first style.

**Separator** `value.info.hijriFormat.seperator` *(default `-`)* — The character between the parts.

**Add Zero To Numbers Less Than 10** `value.info.hijriFormat.addZeroToNumbersLessThan10` *(default on)* — Writes `05` instead of `5`, so dates line up in columns.

## Measures

Many businesses describe an item by three physical measures rather than a single quantity: a sheet of glass is 2 metres by 1.5, a length of cable is 200 metres. Nama carries three measure fields on document lines and writes them together as one measures text, and this group decides how that text is written.

**Length** / **Width** / **Height** `value.measuresConfiguration.length`, `...width`, `...height` — The prefix written before each value in the measures text, and recognised when a user types the text. With `L` and `W` the text reads `L2*W1.5`. All three are empty by default, so the text is just `2*1.5`.

**Separator** `value.measuresConfiguration.seperator` *(default `*`)* — The character between the measures in the measures text, giving `2*1.5`. The system restores the default if you save this empty.

**Calculate Count Based On Qty in Invoices** `value.info.calculateCountBasedOnQty` *(default on)* — On sales document lines that carry measures, changing the quantity recalculates the count (**Measures | Qty**) as the quantity divided by length × width × height, so a quantity of 30 square metres on sheets of 2 × 1.5 gives a count of 10. A measure that is empty, or that the line's unit of measure is flagged to ignore, counts as 1.

## Notes and reloading

**Notes** `info` — A free text field on the configuration record itself. Useful for recording *why* an unusual option was switched on, and when.

The **Reload Configuration** button on this tab forces every server node to drop its cached copy and re-read the record. You rarely need it — saving already refreshes the cache — but it is the first thing to try if one node appears to be behaving differently from another.

## Settings on this tab

Every field on this tab with its exact on-screen label in both languages, so you can find a setting by the name you see. The last column points to the section that explains it.

| Field id | English label | Arabic label | Meaning |
|---|---|---|---|
| `value.info.useFrenchInsteadOfEnglish` | Use French Instead Of English | استعمال الفرنسية بدلا من الإنجليزية | [Language and regional settings](#Language-and-regional-settings) |
| `value.info.additionalLanguages` | Additional Languages | لغات إضافية | [Language and regional settings](#Language-and-regional-settings) |
| `value.info.audioSpeechContextLanguage` | Audio Speech Context Language | لغة التعرف على الصوت | [Language and regional settings](#Language-and-regional-settings) |
| `value.info.addedHoursToTime` | Added Hours To Time (Time Zone Diff) | الساعات المضافة للوقت (Time Zone Diff) | [Language and regional settings](#Language-and-regional-settings) |
| `value.info.alwaysEnsureTimeZone` | Always Ensure Time Zone | التأكد دائما من المنطقة الزمنية | [Language and regional settings](#Language-and-regional-settings) |
| `value.info.defaultDisplayDecimalPlaces` | Default Display Decimal Places | عدد خانات الكسر الافتراضي | [Numbers and decimal places](#Numbers-and-decimal-places) |
| `value.info.percentageFractionalDecimalPlaces` | Percentage Fractional Decimal Places | عدد خانات النسب المئوية | [Numbers and decimal places](#Numbers-and-decimal-places) |
| `value.info.rateFractionalDecimalPlaces` | Rate Fractional Decimal Places | عدد خانات معدل العملة | [Numbers and decimal places](#Numbers-and-decimal-places) |
| `value.info.doNotUseTodayAndYesterdayForDates` | Do Not Use Today and Yesterday in List Views | عدم استعمال اليوم و الأمس في التواريخ بعرض القوائم | [Numbers and decimal places](#Numbers-and-decimal-places) |
| `value.info.hijriFormat.dayPosition` | Day Position | موقع اليوم | [Hijri date format](#Hijri-date-format) |
| `value.info.hijriFormat.monthPosition` | Month Position | موقع الشهر | [Hijri date format](#Hijri-date-format) |
| `value.info.hijriFormat.yearPosition` | Year Position | موقع السنة | [Hijri date format](#Hijri-date-format) |
| `value.info.hijriFormat.seperator` | Separator | الفاصل | [Hijri date format](#Hijri-date-format) |
| `value.info.hijriFormat.addZeroToNumbersLessThan10` | Add Zero To Numbers Less Than 10 | إضافة صفر قبل الأرقام أقل من 10 | [Hijri date format](#Hijri-date-format) |
| `value.info.hijriFields` | Hijri Fields | الحقول الهجري دائما | Date fields that are always shown as Hijri dates, whatever calendar the user logged in with. |
| `value.info.hijriFields.entityType` | Entity Type | النوع | The screen the line applies to; leave it empty to cover the field on every screen. |
| `value.info.hijriFields.fieldId` | On Field | الحقل | The date field to show as Hijri. |
| `value.measuresConfiguration.length` | Measures \| Length | الأبعاد \| الطول | [Measures](#Measures) |
| `value.measuresConfiguration.width` | Measures \| Width | الأبعاد \| العرض | [Measures](#Measures) |
| `value.measuresConfiguration.height` | Measures \| Height | الأبعاد \| الارتفاع | [Measures](#Measures) |
| `value.measuresConfiguration.seperator` | Separator | الفاصل | [Measures](#Measures) |
| `value.info.calculateCountBasedOnQty` | Calculate Count Based On Qty in Invoices | حساب العدد بناءً على الكمية في الفواتير | [Measures](#Measures) |
