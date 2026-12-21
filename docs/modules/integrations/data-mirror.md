---
entities: [DataMirrorTarget, DataMirrorTable]
description: "Data Mirror copies Nama records, or the rows of a SQL query, into tables of an outside Supabase database and keeps them in step: the Data Mirror Target and Data Mirror Table screens, key kinds, column converters, when rows are sent, the delete guard, the buttons and the messages."
---
# Data Mirror

Data Mirror keeps tables of an outside database in step with Nama. Each **Data Mirror Table** turns Nama
records, or the rows of a SQL query, into the rows of one external table, and Nama inserts, updates and
deletes those rows by itself as the data changes. It works one way: Nama writes, and reads back only the
keys of the target table (for the parity check).

- Licence: `integrations`.
- Screens: **Integrations → Master Files → Data Mirror Target** and **Integrations → Master Files → Data Mirror Table**.
- Target kind: **Supabase** only.

## Conditions for sending

Nothing is sent unless all of these hold:

1. The server's `nama.properties` has `send-data-mirror=true` (see [nama.properties](/getting-started/nama-properties)).
   **Test Connection** and **Verify Columns** work without it.
2. The target and the table are not **Inactive**.
3. The target is authorized for this database (see [Test Connection and Send From This Database](#Test-Connection-and-Send-From-This-Database)).
4. With [replication](/platform/global-config/global-config-replication) enabled, only the head office sends; other sites send nothing.

## Setting up

1. In Supabase, create the target table. Nama writes with an upsert on the **Key Column**
   (`on_conflict=<Key Column>`), so that column needs a primary key or unique constraint.
2. Create a **Data Mirror Target**: **Target Kind** = Supabase, **Target URL**, **Service Key**. Save.
3. Press **Test Connection**. The first successful test makes this database the only one allowed to send.
4. Create one **Data Mirror Table** per external table: target, **External Table Name**, **Key Column**,
   **Key Kind**, **Rows From**, then the columns (Entity mode) or the query (Query mode). Save.
5. Press **Verify Columns**.
6. The first compare runs within a minute of saving and sends every row; its result is on the
   **Rows and Send Status** page.

## Data Mirror Target

Header: the usual code and names, then:

| Field | Rule |
|---|---|
| **Target Kind** - `targetKind` | Required. `Supabase` |
| **Inactive** - `inactive` | Ticked: no table of this target sends |
| **Target URL** - `targetUrl` | The Supabase project URL, e.g. `https://<project>.supabase.co`. A trailing `/` or `/rest/v1` is removed; Nama calls `<URL>/rest/v1/<External Table Name>`. Required for Supabase |
| **Service Key** - `serviceKey` | The project's secret key. Stored encrypted. Sent in the `apikey` header; a legacy JWT key (starts with `eyJ`) is also sent as `Authorization: Bearer`. Required for Supabase |
| **Authorized Nama Database** - `authorizedDatabase` | Read only. The SQL Server database name allowed to send to this target |
| **Connect Timeout Seconds** - `connectTimeoutSeconds` | Empty or 0 = 10 |
| **Read Timeout Seconds** - `readTimeoutSeconds` | Empty or 0 = 60 |
| **Batch Size** - `batchSize` | Rows per request. Empty or 0 = 200. Never more than 1000 for Supabase |
| **Entity Mode Compare Every (Minutes)** - `entityModeCompareMinutes` | Empty or 0 = 15 |
| **Query Mode Compare Every (Minutes)** - `queryModeCompareMinutes` | Empty or 0 = 1 |
| **Max Deleted Rows Per Run** - `maxDeletedRowsPerRun` | Empty or 0 = 50. See [Delete guard](#Delete-guard) |
| **Max Deleted Rows Percent** - `maxDeletedRowsPercent` | Empty or 0 = 30 |
| **Arabic JSON Key** - `arabicJsonKey` | Empty = `ar_001`. Key of the Arabic text in a Bilingual column |
| **English JSON Key** - `englishJsonKey` | Empty = `en_US`. Key of the English text in a Bilingual column |

### Test Connection and Send From This Database

- **Test Connection** (`testDataMirrorConnection`) calls the target and changes nothing in it. On success,
  if **Authorized Nama Database** is empty, it is filled with the current database name. If it holds another
  database, the result names both and nothing changes.
- **Send From This Database** (`authorizeDataMirrorDatabase`) asks for confirmation, then makes the current
  database the only one allowed. The database authorized before stops sending.
- The check compares database names only (case ignored). A copy restored under the same database name on
  another server can still send: set `send-data-mirror=false` in that server's `nama.properties`.

## Data Mirror Table

| Field | Rule |
|---|---|
| **Data Mirror Target** - `mirrorTarget` | Required |
| **External Table Name** - `externalTableName` | Required. Table name in the target |
| **Send Order** - `sendOrder` | Tables are worked through in ascending Send Order. When two tables of one target have the same Source Entity Type, Reference columns use the first |
| **Inactive** - `inactive` | Ticked: nothing is sent for this table |
| **Key Column** - `keyColumn` | Required. Target column that holds the key |
| **Key Kind** - `keyKind` | Required. See below |
| **Rows From** - `mirrorMode` | Required. `Entity`: one row per record of the Source Entity Type. `Query`: one row per row of the Query |
| **Source Entity Type** - `sourceEntityType` | Entity mode: required. Query mode: optional; a change to a record of this type asks for a compare, and with Integer From Id Registry every record of this type gets its number before the query runs |
| **Criteria** - `criteria` | Entity mode only. A [Criteria Definition](/platform/automation-and-rules/criteria-definitions) for the Source Entity Type; only matching records are sent |
| **Query** - `query` | Query mode: required. See [Query mode](#Query-mode) |

**Key Kind** values:

| Value | Key sent |
|---|---|
| **Nama ID** (`NamaId`) | The record's id, as text |
| **Code** (`Code`) | The record's code. When the code changes, the old row is deleted before the new one is sent |
| **Integer From Id Registry** (`RegistryInteger`) | A number kept per target and record, counted per entity type; a new record gets the highest number of its type plus 1. Sent as a number |

### Columns grid (`mirrorColumns`), Entity mode only

The Key Column is filled from the Key Kind; do not add it as a line. At least one active line is required.

| Column | Rule |
|---|---|
| **Column Name** - `columnName` | Required. Target column. Must not repeat |
| **Field Path** - `fieldPath` | Field of the record (suggestions list the Source Entity Type's fields). Required except for Template and Groovy |
| **Converter** - `mirrorConverter` | Required. See below |
| **Expression** - `expression` | Required for Details, Template and Groovy |
| **Inactive** - `inactive` | Ticked: the column is not sent |

| Converter | Value sent |
|---|---|
| **Text** | Text. Empty text is sent as null; a reference sends the referenced record's code |
| **Number** | Decimal number |
| **Boolean** | `true` / `false`; empty = `false` |
| **Date** | `yyyy-MM-dd` |
| **Date Time** (`DateTime`) | UTC instant, e.g. `2026-12-15T10:30:00Z`; the stored time is read in the server's time zone |
| **Bilingual** | JSON object `{"<Arabic JSON Key>": <field>1, "<English JSON Key>": <field>2}`. Field Path without the language digit (`name` reads `name1` and `name2`); a path ending in `1` also works |
| **Reference** | Key of the referenced record in the table of the same target whose Source Entity Type is the referenced type; null when there is no such table |
| **Reference List** (`ReferenceList`) | JSON array of such keys; the path may pass through a grid of lines. References without a table are left out |
| **Details** | Field Path = a grid of lines. Expression = one line per JSON key, `jsonKey=fieldPath`, or `fieldPath` alone when the key is the path. Sends a JSON array of objects; a reference inside a line becomes its key |
| **Template** | Expression is a [Tempo](/admin/tempo) template rendered on the record; sends text |
| **Groovy** | Expression is a Groovy script; the record is the variable `record`; the returned value is sent |

### Watched Entity Types grid (`watchedTypes`)

**Entity Type** - `entityType` (required). A saved, deleted, cancelled or un-cancelled record of one of these
types asks for a compare of the whole table. List here the types whose fields the columns or the query read
through references (e.g. the customer group behind a customer's group name column).

## Query mode

- **Query** must be one read-only `SELECT`. It runs in a transaction that is always rolled back.
- Each result column is a target column of the same name. The Key Column must be one of them and have a value
  in every row; a key that repeats stops the compare.
- Two columns named `<column>__<language>` become one JSON column: `name__ar_001` and `name__en_US` send
  `"name": {"ar_001": ..., "en_US": ...}`. The language part is used as written.
- Values go as returned: empty text as null, numbers, dates as `yyyy-MM-dd`, date-times as UTC, ids as text.
- The Columns grid and Criteria are not used.
- With **Integer From Id Registry**, join the numbers from the SQL table `DataMirrorIdRegistry` (columns
  `recordId`, `recordEntityType`, `mirrorTarget_id`, `integerId`); set **Source Entity Type** so every record
  has its number before the query runs.

## When rows are sent

A background worker runs every minute, and at once after a record change or a button. Each turn does one
piece of work: first one batch of queued records of an Entity-mode table, otherwise one table whose compare
is due.

| Event | What happens |
|---|---|
| A record of an Entity-mode table's Source Entity Type is saved, deleted, cancelled or un-cancelled | The record is checked at once. Committed (not a draft, not cancelled) and matching the Criteria: its row is sent if it differs from the last row sent. Otherwise its row is deleted from the target, if it was sent. Cancelling a record therefore deletes its row; un-cancelling sends it again |
| A record of a Watched Entity Type, or of a Query-mode table's Source Entity Type, changes | A compare of the table is requested |
| The Data Mirror Table is saved | A compare of the table is requested |
| Compare due: every Entity Mode / Query Mode Compare Every (Minutes) after the last one, when requested, or never compared | Every row is built; new and changed rows are sent, rows whose key is gone are deleted, unchanged rows are skipped. It also catches what change events miss: related records, changes made outside the screens, a server restart |

### Failures and retries

- Target unreachable, service key refused (HTTP 401/403), table or column missing, or target unavailable
  (HTTP 502–504, 520–524): the table pauses for 2 minutes; no row is marked failed.
- Timeout, HTTP 408/429/other 5xx, or a row the database refused: the row's line gets **Retry** with its
  **Error Message**, **Failed Request** and **Failed Response**, and is tried again after 1, 2, 4, 8, 16, 32,
  then every 60 minutes. After the 11th failure it becomes **Blocked** and waits until its row changes or it is
  resent. A refused batch is resent row by row, so one bad row does not hold back the others.
- Target inactive or not authorized for this database: the reason is written to **Last Compare Result** and the
  table pauses for 2 minutes.
- Query mode, the query can not be read (refused as not read-only, an SQL error, a key returned twice or a row
  without a key): nothing is sent, the reason is written to **Last Compare Result**, and the next compare runs after
  the compare interval or when the table is saved.

## Delete guard

- Limit per compare = the larger of **Max Deleted Rows Per Run** and **Max Deleted Rows Percent** of the rows
  sent so far.
- A compare that would delete more than that sends nothing for the table (no new or changed rows either), sets
  **Deletes Waiting Confirmation**, and puts this on the [critical errors](/admin/troubleshooting/critical-errors)
  list. Each later compare does the same until the deletes are confirmed. Single record changes of an
  Entity-mode table are still sent.
- To release: check the Query or Criteria first, then press **Confirm Waiting Deletes**. The next compare
  deletes the rows and the critical error goes.

## Rows and Send Status page

The table's second page has two lists:

- **Last Compare** (`dataMirrorTableStates`): **Last Compare Time**, **Last Compare Result**
  (`Rows: {0}, sent: {1}, deleted: {2}, unchanged: {3}, failed: {4}`, or why nothing was sent),
  **Deletes Waiting Confirmation**, **Deletes Confirmed**, **Compare Requested**.
- **Rows and Send Status** (`dataMirrorEntries`): one line per row: **Record**, **Key Value**, **Status**,
  **Trials**, **Last Send Time**, **Next Trial Time**, **Error Message**; hidden columns **Integer ID**,
  **Last Sent Row Hash**, **Error Description**, **Failed Request**, **Failed Response**. Status: **Initial** =
  waiting to be checked, **Executed** = the target has the row, **Retry**, **Blocked** (see above).

## Buttons

All need a saved record.

| Button | Effect |
|---|---|
| **Test Connection** / **Send From This Database** | On the target. See [above](#Test-Connection-and-Send-From-This-Database) |
| **Verify Columns** (`verifyDataMirrorColumns`) | Checks that the target table has every column: Entity mode, the Key Column and the active Column Names; Query mode, the columns the query returns (needs at least one row). Changes nothing and works before the target is authorized |
| **Compare Now** (`compareDataMirrorTableNow`) | Requests a compare; it runs within a minute. Also reports if the table is inactive or the target cannot send |
| **Parity Check With Target** (`checkDataMirrorParity`) | Asks for confirmation. Reads every key of the target table: rows Nama sent that are missing are queued again; keys Nama does not send are deleted from the target, unless there are more than the delete limit, then none is deleted. Needs one finished compare and an authorized target |
| **Confirm Waiting Deletes** (`confirmDataMirrorDeletes`) | Asks for confirmation. Only when Deletes Waiting Confirmation is above 0 |
| **Resend All Rows** (`resendAllDataMirrorRows`) | Asks for confirmation. Every row of the table is sent again |
| **Resend Selected Rows** (`resendSelectedDataMirrorEntries`) | Toolbar of the Rows and Send Status list. The selected rows are sent again |

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *A Supabase target needs the target URL and the service key* — «وجهة Supabase تحتاج إلى رابط الوجهة ومفتاح الخدمة» | Saving a Supabase target without both | Fill Target URL and Service Key |
| *Write the query that returns the rows of the table* — «اكتب الاستعلام الذي يرجع صفوف الجدول» | Query mode without a Query | Write the query |
| *Choose the entity type whose records become the rows of the table* — «اختر نوع الكيان الذي تصبح سجلاته صفوف الجدول» | Entity mode without Source Entity Type | Choose it |
| *Add at least one column* — «أضف عمودًا واحدًا على الأقل» | Entity mode with no active column line | Add a line |
| *Column {0} is repeated* — «العمود {0} مكرر» | Two active lines with the same Column Name | Remove one |
| *Column {0} is the key column, the key kind fills it, so remove its line* — «العمود {0} هو عمود المفتاح، ويملؤه نوع المفتاح، لذا احذف سطره» | A line named like the Key Column | Delete the line |
| *Column {0} needs a field path* — «العمود {0} يحتاج إلى مسار حقل» | Converter other than Template or Groovy without Field Path | Fill Field Path |
| *Column {0} needs an expression* — «العمود {0} يحتاج إلى تعبير» | Details, Template or Groovy without Expression | Fill Expression |
| *Data Mirror sends nothing until send-data-mirror is true in nama.properties* — «مرآة البيانات لا ترسل شيئًا حتى تصبح قيمة send-data-mirror هي true في ملف nama.properties» | The server switch is off | Add `send-data-mirror=true` to the server's `nama.properties` |
| *Data Mirror target {0} is inactive* — «وجهة مرآة البيانات {0} غير نشطة» | Target Inactive ticked | Untick it |
| *Test the connection of Data Mirror target {0} before it sends anything* — «اختبر الاتصال بوجهة مرآة البيانات {0} قبل أن ترسل أي شيء» | No Authorized Nama Database | Press Test Connection |
| *Data Mirror target {0} may only send from database {1}, and this database is {2}* — «وجهة مرآة البيانات {0} مسموح لها بالإرسال من قاعدة البيانات {1} فقط، وقاعدة البيانات الحالية هي {2}» | Another database is authorized | On the database that must send, press Send From This Database |
| *Data Mirror table {0} would delete {1} rows from the target, more than the limit of {2}. Its compare sends nothing until the deletes are confirmed; changes to single records are still sent* — «جدول مرآة البيانات {0} سيحذف {1} صفًا من الوجهة، وهذا أكثر من الحد المسموح {2}. لن ترسل المقارنة شيئًا حتى يتم تأكيد الحذف، أما تغييرات السجلات المفردة فتُرسل كالمعتاد» | Delete guard | See [Delete guard](#Delete-guard) |
| *The target {0} can not be reached: {1}* — «لا يمكن الوصول إلى الوجهة {0}: {1}» | Network or URL problem | Check Target URL and the network |
| *The target {0} did not answer in time* — «لم ترد الوجهة {0} في الوقت المحدد» | Read timeout | Retried by itself; raise Read Timeout Seconds if it repeats |
| *The target refused the service key: {0}* — «رفضت الوجهة مفتاح الخدمة: {0}» | HTTP 401/403 | Enter the project's secret key |
| *The table was not found on the target: {0}* — «الجدول غير موجود في الوجهة: {0}» | External Table Name does not exist | Create the table or fix the name |
| *The target table lacks a column: {0}* — «ينقص جدول الوجهة عمود: {0}» | A sent column does not exist | Add the column, then Verify Columns |
| *The target is not available now: {0}* — «الوجهة غير متاحة الآن: {0}» | HTTP 502–504, 520–524 | Retried by itself |
| *Could not build the row of {0}: {1}* — «تعذر تكوين صف {0}: {1}» | A Field Path, Template or Groovy failed on that record | Fix the column; the row is retried |
| *The query returns the key {0} more than once* — «الاستعلام يرجع المفتاح {0} أكثر من مرة» | Duplicate key in Query mode | Make the key unique |
| *A row of the query has no value in the key column {0}* — «أحد صفوف الاستعلام ليس له قيمة في عمود المفتاح {0}» | Null or missing key column | Return the Key Column in every row |
| *The query of Data Mirror table {0} could not be read: {1}* — «تعذّرت قراءة استعلام جدول مرآة البيانات {0}: {1}» | The query was refused as not read-only, or SQL Server returned an error | Fix the Query and save the table |
| *The target table {0} has no column named: {1}* — «لا يوجد في جدول الوجهة {0} عمود باسم: {1}» | Verify Columns found missing columns | Add them in the target |
| *The query of table {0} returns no rows, so its columns can not be checked* — «استعلام الجدول {0} لا يعيد أي صفوف، لذلك لا يمكن التحقق من أعمدته» | Verify Columns in Query mode with an empty result | Check the query |
| *Table {0} has never been compared. Wait for its first compare before the parity check* — «لم تتم مقارنة الجدول {0} من قبل. انتظر أول مقارنة له قبل مطابقة الصفوف مع الوجهة» | Parity check before the first compare | Press Compare Now and wait |
| *{0} rows of the target table {1} are not sent by Nama, more than the delete limit of {2}, so none of them was deleted. Check them, and raise the limits of the target if they should go* — «يوجد في جدول الوجهة {1} عدد {0} صف لا ترسلها نما، وهذا أكثر من حد الحذف ({2})، لذلك لم يُحذف أي منها. راجعها، وارفع حدود الوجهة إذا كان يجب حذفها» | Parity check found too many extra rows | Check them; raise the target's delete limits if they should go |
| *No deletes of table {0} wait for confirmation* — «لا يوجد حذف في الجدول {0} ينتظر التأكيد» | Confirm Waiting Deletes with nothing held | Nothing to do |
| *Save the record before running this action* — «احفظ السجل قبل تنفيذ هذا الإجراء» | Button on an unsaved record | Save first |
