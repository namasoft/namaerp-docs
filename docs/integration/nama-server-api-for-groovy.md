---
title: "Nama Server API for Groovy"
description: "The nama object in Groovy code on the server, for Web App endpoints and for entity actions: find, create, change, save and delete records, prices, SQL, emails and notifications, with approvals and refusals."
entities: [WebApp, EntityFlow]
---

# Nama Server API for Groovy

`nama` is an object that Groovy code on the server uses to work with Nama ERP records: read, create, change, save and delete them, get prices, run queries, send emails and notifications. It is there in two places, the same object with the same calls:

| Where | What the code is |
|---|---|
| A [Web App endpoint](/integration/custom-front-ends-web-apps#Groovy-endpoints) | `server/<name>.groovy`, called by a page with `nama.app.call` |
| An [entity action](/entity-flows/core/EAGroovyAction) | The **Groovy Script** of an entity flow line or of a task schedule line |

::: warning Release 202612202115 or later
`nama` exists only on servers from release 202612202115 onwards. On an older server a Groovy script that uses it fails with *No such property: nama*: write it with Nama's Java classes instead, like the [Groovy examples](/entity-flows/groovy/) that do not use `nama`. To check a server, call `<prefix>GetAppVersion`: its build stamp (yyyyMMddHHmm) must be 202612202115 or later.
:::

**No import is needed for it.** Nama adds it to every script it compiles. A script that has a variable, a field or a parameter of its own named `nama` keeps using its own. Groovy or Java code compiled elsewhere imports it: `import static com.namasoft.scripting.NamaApi.nama`.

`nama` in a page (`window.nama`) and `nama` on the server are two different objects. The page's one is described in [Custom Front-Ends](/integration/custom-front-ends-web-apps).

**Use `nama` before any other server class.** Its calls are a contract: they get additions, never changes. Everything else that a script can import (`Persister`, `EntityMediator`, `GenericReference`, ...) belongs to Nama's own code and can change in any release.

**It is not bound by the user's security**, like entity flows: `nama` checks no entity rights, no field security and no dimensions. The one exception is [`nama.formFile`](#The-printing-form-as-a-file), which follows the user's printing rights. The code decides who may do what. Validations, numbering, entity flows, approvals and accounting and stock effects do run.

```groovy
// server/confirm-order.groovy of a Web App
class ConfirmOrder implements WebAppEndpoint {
    Object handle(WebAppRequest req) {
        def body = req.json()
        def order = nama.find('SalesOrder', body.order) ?: nama.fail('There is no such order', 404)
        if (order.salesMan?.id != nama.employee?.id)
            nama.fail('This order belongs to another salesman', 403)

        order = nama.edit(order)
        nama.set(order, [remarks: body.note, date1: nama.today])
        def outcome = nama.save(order)
        return [code: order.code, waitingForApproval: outcome.waitingForApproval]
    }
}
```

Complete programs: [Web App Examples](/integration/web-app-examples).

## In an entity action

```groovy
import com.namasoft.infra.domainbase.datafields.LongTextDF
import com.namasoft.infra.domainbase.entity.base.EntityAction
import com.namasoft.infra.domainbase.util.Result

class EAFollowUpTask implements EntityAction<Object> {
    Result doAction(Object invoice, LongTextDF... parameters) {
        def task = nama.create('WorkTask', [
                code: "FU-${invoice.code}", name1: "متابعة ${invoice.code}", name2: "Follow up ${invoice.code}",
                taskStatus: 'NotStarted', actualResponsible: invoice.salesMan, ref1: invoice])
        nama.save(task)
        return Result.createSuccessResult()
    }
}
```

| Subject | In an entity action |
|---|---|
| **The record of the flow** | Change it with `nama.set(object, ...)` and nothing else: no `nama.edit`, no `nama.save`. Nama is already saving it, and these calls are refused for it. On a **Manual** action, and in a task schedule, nothing is saving the record: there use `nama.edit` and `nama.save` |
| **When a change of that record is stored** | On a target action that runs before the record is written, such as **Pre Update Calculated Fields**, **Update Calculated Fields** or **Validate On Save**. Use **Post Commit** for work on other records |
| **Other records** | `nama.create`, `nama.edit`, `nama.save` and `nama.delete` work as in an endpoint, inside the save of the flow's record: if that save is refused later, they are undone with it |
| **Refusing** | `nama.fail('message')` refuses the save with that message. To show several messages at once return a failure `Result`, as in [EAGroovyAction](/entity-flows/core/EAGroovyAction). The user sees *Error while executing entity flow ...* before the message unless the class overrides `shouldNotDisplayEntityFlowNameWhenFailure()` to return `true` |
| **The user** | `nama.user`, `nama.employee` and the dimensions are those of whoever saves the record; in a task schedule, of the user it runs as |
| `nama.sql.file` | Endpoints only: an entity action has no files |

Two complete entity actions written with `nama`: [Follow-up task from a quotation, and a discount limit](/entity-flows/groovy/EAFollowUpTaskFromQuotation).

## Reading the data model

The scripts get Nama's own record objects. Their properties are the field ids of the data model: the [data model site](https://dm.namasoft.com), or the MCP tools `<prefix>DescribeFields` and `<prefix>GetEnumValues`.

| In the data model | In Groovy |
|---|---|
| Entity type `SalesInvoice` | `'SalesInvoice'` in `nama.find`, `nama.create`, ... |
| Field id `valueDate` | `invoice.valueDate` |
| Nested id `money.netValue` | `invoice.money.netValue` |
| Reference `customer` | `invoice.customer` is the customer record itself: `invoice.customer?.contactInfo?.mobile` |
| Grid `details` with the column `item.item` | `invoice.details.each { line -> line.item.item.code }` |
| An id of the form `details.price.unitPrice` | `price.unitPrice` on each line of `details` |
| A reference that can point to several entity types (`ref1`, `fromDoc`) | `nama.find(order.ref1.entityType.toString(), order.ref1.id)` |
| The columns of the table | Not used in Groovy. They are for SQL: `nama.sql` and `.sql` endpoints |

Any nested object or reference can be empty: read through it with `?.`.

**Values are wrapped.** A number, a text, a date or a tick of a record is a Nama value object, not a plain Java value.

| To | Write |
|---|---|
| Compare and calculate with a number | `line.price.netValue > 100`, `line.price.netValue + 5`, `invoice.details.sum { it.price.netValue }` |
| Compare a code or a text | `invoice.code.toString() == 'SI-1'` |
| Test a tick | `customer.b1?.primitiveValue` (`true`, `false` or `null`) |
| Test an option of a list | `invoice.documentFileStatus.toString() == 'Draft'` |
| Get the plain value of any of them | `.primitiveValue`: `BigDecimal`, `String`, `LocalDate`, `Boolean` |
| **Set** a field | `nama.set(invoice, 'remarks', 'text')`. Assigning a plain value (`invoice.remarks = 'text'`) fails with `GroovyCastException`. A value of another record may be assigned as it is: `invoice.remarks = order.remarks` |
| Compare two records | By their id: `invoice.customer?.id == other.customer?.id` |

## Find and list

```groovy
def customer = nama.find('Customer', 'C-0001')                  // by code or id. null when there is none
def order    = nama.find('SalesOrder', body.order)              // also {entityType, id, code}, as a page sends a reference

def orders = nama.list('SalesOrder', [criteria: 'customer.code,Equal,C-0001,AND;', orderBy: 'valueDate desc', pageSize: 20, page: 1])
```

| Option of `nama.list` | Meaning |
|---|---|
| `criteria` | The criteria text of [nama.records](/integration/custom-front-ends-web-apps#namarecords) |
| `orderBy` | One field id, with ` desc` after it for the opposite order |
| `pageSize`, `page` | Without `pageSize` all the records are loaded. `page` starts from 1 |
| `onlyMyDimensions` | `true`: only records of the dimensions the user may see. Default `false` |

- **Never join text that came from a page into `criteria`.** Choose the records with `nama.sql.rows` and its parameters, then load each with `nama.find`.
- `nama.find` also finds a record that the same call saved before it, by code or by id.
- Records are whole objects. To show a long list, or a total, use a query.
- **A record from `nama.find` or `nama.list` is for reading.** `nama.set` on it is refused. Changing its grids directly (`order.details.clear()`) is not refused and is **wrong**: it changes the saved lines without any validation. Open it with `nama.edit` first.

## Create and change

```groovy
def order = nama.create('SalesOrder', [book: 'SO', term: 'SO', customer: customer, legalEntity: nama.legalEntity, branch: nama.branch])
def item = nama.find('InvItem', 'ITM-001')
order.details.add(nama.newLine(order, 'details', [
        'item.item'                       : item,
        'quantity.quantity.primeQty.value': 3,
        'quantity.quantity.primeQty.uom'  : item.primaryUOM.baseUnit,
        'price.unitPrice'                 : 12.5]))
nama.save(order)

order = nama.edit('SalesOrder', order.code)                     // null when there is none
nama.set(order, 'remarks', 'urgent')
nama.set(order.details[0], 'quantity.quantity.primeQty.value', 5)
order.details.removeAll { it.item.item.code.toString() == 'ITM-002' }
nama.save(order)
```

| Call | Does |
|---|---|
| `nama.create(type)`, `nama.create(type, values)` | A new record, not saved yet |
| `nama.newLine(record, grid)`, `nama.newLine(record, grid, values)` | A new line for that grid. **Add it to the grid yourself**, as above |
| `nama.edit(type, codeOrId)`, `nama.edit(record)` | A saved record, opened for change. Refused when the record has a draft or a version that an approval returned |
| `nama.edit(type, codeOrId, [allowDraft: true])`, `nama.edit(record, [allowDraft: true])` | The same, and opens the draft or the returned version when there is one |
| `nama.set(target, field, value)`, `nama.set(target, values)` | Sets fields of a record or of a line, in the order written, and returns the target |

**What `nama.set` accepts**

| Field | Value |
|---|---|
| Number | A number, or a text that is a number: `12.5`, `'12.5'`. A field of whole numbers refuses `2.5` |
| Text | Anything; it is stored as text |
| Date | `'yyyy-MM-dd'`, `'dd-MM-yyyy'`, a `LocalDate`, or a date of another record |
| Date and time | `'yyyy-MM-ddTHH:mm:ss'`, a `LocalDateTime`, or `nama.now` |
| Tick | `true` / `false` |
| An option of a list | Its id: `'NotStarted'` |
| Reference | The record, its code or its id, or the `{entityType, id, code}` a page sends |
| Reference that can point to several entity types | The record, `'Customer#C-0001'`, or `[entityType: 'Customer', code: 'C-0001']` |
| Attachment | `nama.file(name, content)`, what [`nama.files.upload`](/integration/custom-front-ends-web-apps#namaui-print-openRecord-files-approvals) returned in the page (in an endpoint, when the page sends it in the JSON body), an attachment of another record, or the id of a file that Nama holds. An address is refused: a page must not choose what the server connects to |
| Any | `null` or a blank text empties it |

- A nested field is written with dots, and the objects on the way are created: `nama.set(customer, 'contactInfo.mobile', '0555')`.
- A field id that does not exist, a code that is not found and a value of the wrong kind are refused with a message that names the field.
- A grid cannot be set: add lines with `nama.newLine`.

**What a new record gets by itself.** The entity's own initial values, and at the save its number. No [Default Values Template](/platform/everyday-tools/default-values-templates) and none of the screen's field logic is applied: give the book, the term, the legal entity and every other required field yourself.

- **A document's number** comes from its book. **A master file's code** comes from its `group`, when the group numbers its records; otherwise set `code`.
- **Calculated fields** (the totals of lines and of the document) are calculated at the save.
- **A line gets nothing from its item.** Set its unit (`quantity.quantity.primeQty.uom`; the item's base unit is `item.primaryUOM.baseUnit`), and its price and discounts: see [Prices](#Prices). Without the unit the save is refused with *Field Item Quantity | UOM is required, can not be empty*.

**An opened record has to be saved.** A record that was opened with `nama.edit` and not saved when the code ends stops the whole call with an error, because its changes would otherwise be stored without validation. So check first with `nama.find`, and call `nama.edit` when you are sure to change it. After `nama.save`, call `nama.edit` again before you change the record again.

**A record with a draft.** When a saved record has a draft, or an approval returned it for changes, `nama.edit` would open that version, while `nama.find` shows the saved one. So `nama.edit` refuses it unless you pass `allowDraft: true`. Pass it when the endpoint is meant to continue a draft, such as one saved earlier with `nama.saveDraft`.

## Save, approvals and questions

```groovy
def outcome = nama.save(order)                                  // the record is saved as the screen's Save button saves it
if (outcome.waitingForApproval) { /* an approval has started: the record is not final yet */ }
outcome.warnings.each { nama.log(it) }                          // the warnings the screen would show, as text

nama.saveDraft(order)                                           // no validations, no approval
nama.delete(order)                                              // through approvals too
```

After `nama.delete` do not use the record again in the same call.

| Outcome | What happened |
|---|---|
| `waitingForApproval` is `false` | Saved, or deleted |
| `waitingForApproval` is `true` | An [approval definition](/platform/approvals/approvals-system) covers the record. The approval has started; until it ends, a saved record is not final and a deleted record still exists. Tell the user so |
| The call throws | Refused. The message is Nama's own, in the user's language, and goes to the page or to the screen by itself |

**One transaction.** Everything one call does is stored together at its end, or not at all. In an entity action that includes the save of the flow's record.

**A refused save or delete undoes the whole call, also when the code catches the exception.** Do not use `try` to go on after a refusal: test before saving.

**A validation that asks a question** (type **Confirm**) refuses the save with the question as its message, because nobody is there to answer. `nama.save(order, [confirmed: true])` answers yes to all of them; `nama.delete` takes the same option. An endpoint then answers with status **409**, so that its page can ask and call again:

```js
let answer;
try {
  answer = await nama.app.call('place', order);
} catch (e) {
  if (e.status !== 409) throw e;
  if (!await nama.ui.confirm(e.message, {yesNo: true})) return;
  answer = await nama.app.call('place', {...order, confirmed: true});    // the endpoint: nama.save(order, [confirmed: body.confirmed == true])
}
```

## Refusing: nama.fail

`nama.fail(message)` stops the code, undoes everything it did and answers with the message. The message is shown as written.

```groovy
def customer = nama.find('Customer', body.customer) ?: nama.fail('There is no such customer', 404)
```

In an endpoint the second value is the HTTP status: `400` (the default), `403` or `404`. In an entity action it has no effect. Use `400` for a refusal of your own: **409** is kept for a save that asks a question, which the page answers by calling again.

## The gallery

`nama.gallery(record)` gives the files of a saved record's [File Gallery](/platform/documents-and-records/file-gallery), in their order. `nama.changeGallery(record, change)` changes them and gives the files as they are after the change.

```groovy
def customer = nama.find('Customer', body.customer) ?: nama.fail('There is no such customer', 404)
def files = nama.gallery(customer)                                  // GalleryItem: id, fileName, fileSize, fileType, attachment, sortOrder
files = nama.changeGallery(customer, [
        add    : [nama.file('visit.txt', body.note)],               // added after the others
        replace: [(files[0]): nama.file('front.jpg', body.photo)],  // the file keeps its place
        delete : files.findAll { it.fileName.toString() == 'old.pdf' },
        order  : [files[1]]])                                       // first; the others keep their order
```

- **Without saving the record**, as the Gallery's own **Save** button does: no validations, entity flows or new version, and one **Gallery Modified** line in the record's history. All the parts are saved together. The record must be saved already, and not be the record its own entity action is saving.
- `add` takes files made with `nama.file`, or the attachment fields of records. `replace` is a map from a gallery file to its new file; put the file in brackets, `[(file): newFile]`. `delete` and `order` take files of `nama.gallery` or their ids.
- `order` names only the files to move: the ones it leaves out keep their order after them, and added files go last.
- Like the rest of `nama`, it is not bound by the user's rights on the Gallery. A Web App page that changes a Gallery through the user's own rights calls [`nama.gallery`](/integration/custom-front-ends-web-apps#namagallery) in the page instead.

## Reading an image

`nama.readImage(image, values)` reads values from a photo, such as an odometer or a fuel pump, with the AI model of the system. It needs the AI module, and a model that accepts images: the one ticked **Use for Image Reading** in the [AI Module settings](/modules/ai/ai-configuration), or the first one of the grid when none is ticked.

```groovy
import com.namasoft.modules.basic.util.webapp.*

class ReadMeter implements WebAppEndpoint {
    Object handle(WebAppRequest req) {
        def read = nama.readImage(req.json().photo, [               // what nama.files.upload returned in the page
                odometer: [type: 'number', description: 'Total distance on the odometer in km, not the trip meter'],
                plate   : 'The plate number of the car'])
        return read     // {"odometer": {"value": 84213, "confidence": 0.96}, "plate": {"value": null, "confidence": 0}}
    }
}
```

- `image` is an attachment field of a record, a file made with `nama.file`, or what `nama.files.upload` returned in the page. JPG, PNG and WebP are read; large photos are made smaller and turned upright first.
- `values` is a map from names of your choice to what each one is: a description, or a map with `description` and `type`. The types are `text` (the default), `number` and `date`. A precise description gives a better reading.
- Each name comes back with its `value` and its `confidence`, from 0 to 1. What is unclear, missing, or not of the wanted type has the value `null` and the confidence 0.

::: warning Let the user confirm the value
The confidence is the model's own estimate, not a measured one. Show the value in the page for the user to confirm or correct, and check it in the code as well: an odometer, for example, is never below its last reading.
:::

- The call waits for the model, for up to 45 seconds, and keeps the database transaction open. Give it an endpoint of its own, or call it before `nama.edit` and `nama.save`.
- When there is no model, or the model refuses or is too slow, the call fails with a message. To let the user type the value instead, catch it: `try { ... } catch (Exception e) { return [failed: e.message] }`.
- An upload that was only read is not kept. To keep the photo, set it in an attachment field when the record is saved.
- The photo is sent to the provider of the model, and every call is charged by that provider.

## Prices

`nama.price` gives the sales price of an item with the discounts and taxes of the price lists and offers.

```groovy
def price = nama.price(item: 'ITM-001', customer: 'C-0001', quantity: 3)
def line = nama.newLine(order, 'details', [
        'item.item': 'ITM-001', 'quantity.quantity.primeQty.value': 3, 'price.unitPrice': price.unitPrice])
(1..8).each { slot ->
    def discount = price."discount$slot"
    if (discount?.percentage)
        nama.set(line, "price.discount${slot}.percentage", discount.percentage)
}
```

| Parameter | Meaning |
|---|---|
| `item` | Required. This and every other reference: the record, its code or its id |
| `customer`, `quantity`, `date` | Default: no customer, 1, today |
| `uom` | Default: the item's base unit |
| `legalEntity`, `sector`, `branch`, `department`, `analysisSet` | Default: the login's |
| `invoiceClassification`, `priceClassifier1` to `priceClassifier5`, `revision`, `color`, `size` | When prices depend on them |

The answer has the fields of a sales line's `price`: `unitPrice`, `price` (the total before discounts), `discount1` to `discount8` and `tax1` to `tax4` (each with `percentage`, `value` and `afterValue`) and `netValue`. `unitPrice` is 0 when Nama finds no price; an unknown item or customer is refused.

The answer is the same as [`nama.lookups.itemPrice`](/integration/custom-front-ends-web-apps#namalookupsitemPrice) gives a page for the same item, customer and quantity; the page's call also takes a document term. When the price matters, let the endpoint ask for it: a price sent by a page can be changed by its user.

## SQL

```groovy
def rows  = nama.sql.rows('select code, name1 from Customer where {xIN,code,codes} order by code', [codes: ['C-1', 'C-2']])
def first = nama.sql.first('select top 1 id, code from SalesOrder where customer_id = {customer} order by valueDate desc', [customer: customer.id])
def count = nama.sql.value('select count(*) from SalesOrder where salesMan_id = {loginEmployeeId}')
def same  = nama.sql.file('reports/top-items', [fromDate: body.fromDate])          // server/reports/top-items.sql of the app
```

- One `SELECT` only. The placeholders, the session parameters (`loginUserId`, `accessibleBranchIds`, ...) and the refused statements are those of [SQL endpoints](/integration/custom-front-ends-web-apps#SQL-endpoints). Parameters may also be values of a record (`customer.id`, `order.valueDate`).
- `rows` is a list of Maps (`row.code`), `first` one Map or `null`, `value` the first column of the first row or `null`.
- The query sees what the same call has saved before it.
- A result above the row limit is refused, not cut.
- **Never put a value in the text of the query**: `"... where code = '$code'"` is refused. Use a parameter.
- There is no call that changes tables. Change records with `nama.edit` and `nama.save`.

## The printing form as a file

`nama.formFile(record, options)` prints a saved record and returns the file, for an attachment field, the gallery or an email.

```groovy
def pdf = nama.formFile(invoice)                                    // the form Nama chooses, as PDF
def word = nama.formFile(invoice, [form: 'SI-A4', format: 'DOCX'])  // form: a Report Definition code or id

nama.email(to: invoice.customer, subject: "Invoice ${invoice.code}", attachments: [pdf], about: invoice)
```

- **`format`** is `PDF` (the default), `DOCX`, `XLSX` or `PPTX`.
- **It follows the logged-in user's printing rights**, unlike the rest of `nama`: what the print button refuses this user (no print right, a record that may not be printed yet, the print limit, PDF only) is refused here with the same message.
- **Each file counts as a print**, once the call ends well. A call that fails counts nothing. So a user who may print a record once can not print it by hand after the code made its file.
- Only the chosen form is returned, without the forms related to it.
- It prints the saved data: after `nama.edit`, call `nama.save` first.

## Emails and notifications

```groovy
nama.email(to: ['someone@example.com', order.customer], subject: "Order ${order.code}", body: '<p>Thank you</p>',
        attachments: [nama.file('order.csv', csvText)], about: order)

nama.notify(to: order.salesMan, title: "Order ${order.code} was confirmed", about: order)
```

| Parameter | `nama.email` | `nama.notify` |
|---|---|---|
| `to` | An address, an employee (record or code), a customer or another record with contact data, or a list of them | An employee (record or code), a user record, or a list of them |
| `subject` / `title` | Text | Text, required |
| `body` | HTML or text | HTML or text. Without it the title is shown |
| `attachments` | Files made with `nama.file` or `nama.formFile`, or attachment fields of records | |
| `about` | The record the message belongs to. Default: the Web App, or the record of the flow | The record the notification opens. The same default |
| `from` | One of the senders in the email settings | |

- Both are stored with the rest of the call and sent shortly after by Nama's background jobs. A call that fails sends nothing.
- `nama.email` answers the list of addresses. A record without an address is left out and noted in the server log: an empty list means that no email goes out.
- `nama.notify` answers the number of people notified.

## Other libraries

| Need | Use |
|---|---|
| JSON | Jackson: `new com.fasterxml.jackson.databind.ObjectMapper()`, `writeValueAsString(map)`, `readValue(text, Map)`. **`groovy.json` is not installed with Nama**: `import groovy.json.JsonOutput` does not compile |
| Calls to another service | The JDK's `java.net.http.HttpClient`. Give each request a `timeout`: the call keeps a database transaction open while it waits |
| A key or a password | Never in a file of the app. Read it from a Java option of the server, `System.getProperty('accountant.key')`, set with `-Daccountant.key=...` |
| Dates | `java.time` (`LocalDate`, `Duration`) and `groovy-datetime`. `groovy-xml`, `groovy-sql`, `groovy-templates` and the other Groovy modules are not installed |

## The rest

| Call | Gives |
|---|---|
| `nama.user` | The logged-in user's record |
| `nama.employee` | The user's employee, or `null` |
| `nama.legalEntity`, `nama.sector`, `nama.branch`, `nama.department`, `nama.analysisSet` | The login dimensions, or `null` |
| `nama.lang` | `'ar'` or `'en'` |
| `nama.today`, `nama.now` | The date; the date and time |
| `nama.file(name, content)` | A file from bytes, a text (stored as UTF-8) or an input stream, for an attachment field or an email |
| `nama.formFile(record, options)` | The printing form of a record as a file: see [The printing form as a file](#The-printing-form-as-a-file) |
| `nama.toMap(record, fields)` | A Map of the wanted fields, ready to be returned to a page: `nama.toMap(order, ['code', 'customer', 'money.netValue'])`. A reference becomes `{entityType, id, code, name1, name2}`, a group of fields (`money`, a line) a Map of its own fields, an attachment `{id, fileName, size}` |
| `nama.log(message)` | Writes to the server log, with the name of the endpoint or the action in front |

A misspelled option or parameter (`nama.list('Customer', [orderby: 'code'])`) is refused with the list of the known ones.

## Messages you may see

| Message | Why | What to do |
|---|---|---|
| *Field {0} can not be set because record {1} is not opened for change. Get it with nama.edit instead of nama.find, and call nama.edit again after each save* — «لا يمكن تغيير الحقل {0} لأن السجل {1} غير مفتوح للتعديل. احصل عليه باستخدام nama.edit بدلًا من nama.find، واستدع nama.edit مرة أخرى بعد كل حفظ» | `nama.set` on a record from `nama.find` or `nama.list`, or on a record already saved in this call | Open it with `nama.edit` |
| *Record {0} was opened with nama.edit but was never saved. Call nama.save after changing it, or use nama.find to read it only* — «تم فتح السجل {0} باستخدام nama.edit ولم يتم حفظه. استدع nama.save بعد تعديله، أو استخدم nama.find لقراءته فقط» | The code ended with a record opened and not saved; nothing of the call was stored | Save it, or read it with `nama.find` |
| *{0} can not be used with record {1} because Nama is already saving it. Change its fields directly, or with nama.set, in an action that runs before the save* — «لا يمكن استخدام {0} مع السجل {1} لأن نما يقوم بحفظه بالفعل. غيّر حقوله مباشرة، أو باستخدام nama.set، في إجراء يعمل قبل الحفظ» | An entity action called `nama.edit`, `nama.save`, `nama.saveDraft` or `nama.delete` on the record of its own flow | Use `nama.set` on it, on a target action before the save |
| *Record {0} has a draft, or a version that an approval returned, and nama.edit would open that version. Call nama.edit with allowDraft: true to change it* — «السجل {0} له مسودة، أو نسخة راجعة من الاعتماد، و nama.edit سيفتح هذه النسخة. لتعديلها استدع nama.edit مع allowDraft: true» | `nama.edit` on a record that has a draft or a returned version | Tell the user to finish the draft first, or pass `allowDraft: true` when the code should change it |
| *The uploaded file {0} was not found. Upload it again with nama.files.upload* — «الملف المرفوع {0} غير موجود. ارفعه مرة أخرى باستخدام nama.files.upload» | The file is no longer on the server, its object did not come in the JSON body of this call, or the code is not a Web App endpoint | Upload the file again, and send what `nama.files.upload` returned in the body |
| *There is no field {0} in {1}* — «لا يوجد حقل {0} في {1}» | A field id that the record does not have | Take the id from the data model |
| *No record with the code or id {0} was found for the field {1}* — «لم يتم العثور على سجل بالكود أو المعرف {0} للحقل {1}» | `nama.set` of a reference with a code that does not exist | Check the code; nothing is saved without it |
| *The value {0} is not valid for the field {1}* — «القيمة {0} غير صالحة للحقل {1}» | A text that is no number, a fraction in a field of whole numbers, a tick that is not true or false, a date in another form | See [What nama.set accepts](#Create-and-change) |
| *{0} is a grid, so it can not be set. Add lines to it with nama.newLine* — «{0} جدول، لذلك لا يمكن تغيير قيمته مباشرة. أضف إليه سطورًا باستخدام nama.newLine» | `nama.set(order, 'details', ...)` | Add lines with `nama.newLine` |
| *{0} has no parameter {1}. It takes: {2}* — «{0} ليس به معامل باسم {1}. المعاملات المتاحة: {2}» | A misspelled option | Use one of the names listed |
| *The SQL given to nama.sql has values pasted into its text. Write it between single quotes with placeholders such as {0}, and pass the values in the second parameter* — «نص الاستعلام المرسل إلى nama.sql به قيم مدمجة داخله. اكتبه بين علامتي تنصيص مفردتين مع متغيرات مثل {0}، ومرر القيم في المعامل الثاني» | The query was written in double quotes with `${...}` in it | Write it in single quotes with `{name}` placeholders |
| *nama.sql.file works in the endpoints of a Web App only. Write the query in the script with nama.sql.rows* — «nama.sql.file يعمل في endpoints تطبيقات الويب فقط. اكتب الاستعلام داخل السكربت باستخدام nama.sql.rows» | `nama.sql.file` in an entity action | Put the query in the script |
| *No {0} with the code or id {1} was found* — «لم يتم العثور على {0} بالكود أو المعرف {1}» | `nama.price` with an item, a customer or a unit that does not exist | Check the code |
| *{0} has no contact data, so no email can be sent to it* — «{0} ليس به بيانات اتصال، لذلك لا يمكن إرسال بريد إلكتروني إليه» | `to` of `nama.email` is a record of a kind that has no contact data | Pass an address, an employee or a customer |
| *A notification can be sent to an employee or a user only, and {0} is neither* — «يمكن إرسال الإشعار إلى موظف أو مستخدم فقط، و{0} ليس أيًا منهما» | `to` of `nama.notify` is another kind of record | Pass the employee or the user |
| *No employee with the code or id {0} was found to receive the message* — «لم يتم العثور على موظف بالكود أو المعرف {0} لاستلام الرسالة» | `to` of `nama.email` or `nama.notify` is a code that no employee has | Check the code |
| *nama.fail can answer with the status 400, 403 or 404 only, not {0}* — «يمكن أن يرد nama.fail بالحالة 400 أو 403 أو 404 فقط، وليس {0}» | Another status in `nama.fail` | Use one of the three |
| *Save the record first, its gallery is saved with it* — «احفظ السجل أولاً، وسيتم حفظ معرض الملفات معه» | `nama.changeGallery` on a record that was never saved | Save it with `nama.save` first |
| *A file of nama.changeGallery is made with nama.file, or taken from an attachment field, not {0}* — «ملف nama.changeGallery يُنشأ بـ nama.file أو يؤخذ من حقل مرفق، وليس {0}» | `add` or `replace` holds something else, such as a text | Make the file with `nama.file` |
| *The order of nama.changeGallery names {0}, which is not a file of this gallery or is being deleted* — «ترتيب nama.changeGallery يذكر {0}، وهو ليس ملفًا في معرض الملفات هذا أو سيُحذف» | `order` names a file of another record, or one that `delete` removes | Take the files from `nama.gallery` of the same record |
| *No AI model is defined. Add one to the Models Definition of the AI module settings* — «لا يوجد نموذج ذكاء اصطناعي معرّف. أضف نموذجًا إلى تعريفات النماذج في إعدادات الذكاء الاصطناعي» | `nama.readImage` when no line of the grid has a provider, a model name and a key | Define a model that accepts images |
| *The AI model could not read the image: {0}* — «لم يتمكن نموذج الذكاء الاصطناعي من قراءة الصورة: {0}» | The provider refused the call: a wrong key, no credit, or a model that does not accept images | Read the reason at the end of the message; tick another model **Use for Image Reading** if it is the model |
| *The AI model did not answer within {0} seconds* — «لم يرد نموذج الذكاء الاصطناعي خلال {0} ثانية» | The model is slow, or the server can not reach the provider | Try again, or use a faster model |
| *The file {0} is not an image that can be read. Use a JPG, PNG or WebP image* — «الملف {0} ليس صورة يمكن قراءتها. استخدم صورة JPG أو PNG أو WebP» | Another kind of file, such as a PDF or an iPhone HEIC photo | Send one of the three kinds |
| *nama.formFile prints with the rights of the logged-in user, and this code runs without a user* — «يطبع nama.formFile بصلاحيات المستخدم الحالي، وهذا الكود يعمل بدون مستخدم» | The code runs with no logged-in user, as in some scheduled tasks | Call it where a user is logged in |
| *nama.formFile can not make a file of the format {0}. It makes: {1}* — «لا يمكن أن ينشئ nama.formFile ملفًا بالصيغة {0}. الصيغ المتاحة: {1}» | Another value in `format` | Use one of the formats listed |
| *Record {0} has changes that are not saved, and a form prints the saved data. Call nama.save before nama.formFile* — «السجل {0} به تعديلات غير محفوظة، والنموذج يطبع البيانات المحفوظة. استدع nama.save قبل nama.formFile» | `nama.formFile` between `nama.edit` and `nama.save` | Save the record first |
| *There is no printing form with the code or id {0}* — «لا يوجد نموذج طباعة بالكود أو المعرف {0}» | `form` is not the code of a Report Definition | Check the code |
| *{0} is not a printing form of {1}* — «{0} ليس نموذج طباعة للنوع {1}» | `form` is a report, or a form of another record type | Use a printing form of the record's own type |
| *There is no printing form that fits record {0}* — «لا يوجد نموذج طباعة مناسب للسجل {0}» | `form` was left out and no form fits the record | Define a printing form for the type, or name one in `form` |
