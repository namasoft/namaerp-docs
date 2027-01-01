---
title: "واجهة خادم نما لـ Groovy"
description: "الكائن nama في كود Groovy على الخادم، لنقاط نهاية تطبيقات الويب ولإجراءات مسارات الكيانات: البحث عن السجلات وإنشاؤها وتعديلها وحفظها وحذفها، والأسعار، و SQL، والبريد الإلكتروني والإشعارات، مع الموافقات والرفض."
entities: [WebApp, EntityFlow]
---

# واجهة خادم نما لـ Groovy

`nama` كائن يستخدمه كود Groovy على الخادم للتعامل مع سجلات نما: قراءتها وإنشاؤها وتعديلها وحفظها وحذفها، ومعرفة الأسعار، وتشغيل الاستعلامات، وإرسال البريد الإلكتروني والإشعارات. وهو موجود في مكانين، الكائن نفسه بالاستدعاءات نفسها:

| المكان | ما الكود |
|---|---|
| [نقطة نهاية تطبيق ويب](/ar/integration/custom-front-ends-web-apps#nqT-nhy-Groovy) | `server/<name>.groovy`، تستدعيه صفحة بـ `nama.app.call` |
| [إجراء مسار كيان](/entity-flows/core/EAGroovyAction) | **Groovy Script** في سطر مسار كيان أو في سطر **مهمة مجدولة** |

::: warning تتطلب إصدار 202612202115 فأحدث
لا يوجد الكائن `nama` إلا في الخوادم من إصدار 202612202115 فصاعداً. أما في الخادم الأقدم فيفشل نص Groovy الذي يستخدمه بالخطأ *No such property: nama*: اكتبه بأصناف Java في نما بدلًا منه، مثل [أمثلة Groovy](/entity-flows/groovy/) التي لا تستخدم `nama`. ولمعرفة إصدار الخادم استدعِ `<prefix>GetAppVersion`: يجب أن يكون رقم بنائه (yyyyMMddHHmm) هو 202612202115 أو بعده.
:::

**لا يحتاج إلى import.** نما يضيفه إلى كل سكربت يترجمه. والسكربت الذي فيه متغير أو حقل أو معامل خاص به اسمه `nama` يبقى يستخدم ما عنده. وكود Groovy أو Java الذي يُترجم في مكان آخر يستورده: `import static com.namasoft.scripting.NamaApi.nama`.

`nama` في الصفحة (`window.nama`) و `nama` على الخادم كائنان مختلفان. وكائن الصفحة موصوف في [الواجهات المخصصة](/ar/integration/custom-front-ends-web-apps).

**استخدم `nama` قبل أي class آخر على الخادم.** استدعاءاته عقد: تُضاف إليه أشياء ولا يتغير ما فيه. وكل ما يستطيع السكربت استيراده غير ذلك (`Persister` و `EntityMediator` و `GenericReference` و ...) جزء من كود نما نفسه، وقد يتغير في أي إصدار.

**لا تقيّده صلاحيات المستخدم**، كمسارات الكيانات: `nama` لا يفحص صلاحيات الكيانات ولا صلاحيات الحقول ولا المحددات. والاستثناء الوحيد هو `nama.formFile` الذي يتقيد بصلاحيات الطباعة للمستخدم (انظر «نموذج الطباعة كملف» أدناه). والكود هو الذي يقرر من يحق له ماذا. أما قواعد التحقق والترقيم ومسارات الكيانات والموافقات والتأثيرات المحاسبية والمخزنية فتعمل.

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

برامج كاملة: [أمثلة تطبيقات الويب](/ar/integration/web-app-examples).

## في إجراء مسار كيان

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

| الموضوع | في إجراء مسار كيان |
|---|---|
| **سجل المسار نفسه** | غيّره بـ `nama.set(object, ...)` ولا شيء غيره: لا `nama.edit` ولا `nama.save`. فنما يحفظه بالفعل، وهذه الاستدعاءات تُرفض معه. وفي الإجراء **يدوي**، وفي المهمة المجدولة، لا شيء يحفظ السجل: هناك استخدم `nama.edit` و `nama.save` |
| **متى يُخزَّن تغيير ذلك السجل** | مع إجراء يعمل قبل كتابة السجل، مثل **ما قبل تحديث الحقول المحسوبة** أو **تحديث الحقول المحسوبة** أو **إمكانية الحفظ**. واستخدم **تأثيرات الحفظ** للعمل على سجلات أخرى |
| **السجلات الأخرى** | `nama.create` و `nama.edit` و `nama.save` و `nama.delete` تعمل كما في نقطة النهاية، داخل حفظ سجل المسار: إذا رُفض ذلك الحفظ بعدها، تراجعت معه |
| **الرفض** | `nama.fail('message')` يرفض الحفظ بتلك الرسالة. ولإظهار عدة رسائل معًا أعِد `Result` فاشلًا، كما في [EAGroovyAction](/entity-flows/core/EAGroovyAction). ويرى المستخدم *Error while executing entity flow ...* قبل الرسالة، إلا إذا أعاد الـ class القيمة `true` من `shouldNotDisplayEntityFlowNameWhenFailure()` |
| **المستخدم** | `nama.user` و `nama.employee` والمحددات هي لمن يحفظ السجل؛ وفي المهمة المجدولة للمستخدم الذي تعمل باسمه |
| `nama.sql.file` | لنقاط النهاية فقط: إجراء المسار ليست له ملفات |

إجراءان كاملان مكتوبان بـ `nama`: [مهمة متابعة من عرض سعر، وحد للخصم](/entity-flows/groovy/EAFollowUpTaskFromQuotation).

## قراءة نموذج البيانات

السكربتات تحصل على كائنات السجلات الخاصة بنما. وخصائصها هي معرّفات الحقول في نموذج البيانات: [موقع نموذج البيانات](https://dm.namasoft.com)، أو أداتا MCP المسماتان `<prefix>DescribeFields` و `<prefix>GetEnumValues`.

| في نموذج البيانات | في Groovy |
|---|---|
| نوع الكيان `SalesInvoice` | `'SalesInvoice'` في `nama.find` و `nama.create` و ... |
| معرّف الحقل `valueDate` | `invoice.valueDate` |
| المعرّف المتداخل `money.netValue` | `invoice.money.netValue` |
| المرجع `customer` | `invoice.customer` هو سجل العميل نفسه: `invoice.customer?.contactInfo?.mobile` |
| الجدول `details` بالعمود `item.item` | `invoice.details.each { line -> line.item.item.code }` |
| معرّف على صورة `details.price.unitPrice` | `price.unitPrice` في كل سطر من `details` |
| مرجع يشير إلى أكثر من نوع كيان (`ref1` و `fromDoc`) | `nama.find(order.ref1.entityType.toString(), order.ref1.id)` |
| أعمدة الجدول في قاعدة البيانات | لا تُستخدم في Groovy. هي لـ SQL: `nama.sql` ونقاط النهاية `.sql` |

أي كائن متداخل أو مرجع قد يكون فارغًا: اقرأ عبره بـ `?.`.

**القيم مغلَّفة.** الرقم والنص والتاريخ وعلامة الاختيار في السجل كائنات قيم خاصة بنما، لا قيم Java عادية.

| لكي | اكتب |
|---|---|
| تقارن رقمًا وتحسب به | `line.price.netValue > 100` و `line.price.netValue + 5` و `invoice.details.sum { it.price.netValue }` |
| تقارن كودًا أو نصًّا | `invoice.code.toString() == 'SI-1'` |
| تختبر علامة اختيار | `customer.b1?.primitiveValue` (`true` أو `false` أو `null`) |
| تختبر خيارًا من قائمة | `invoice.documentFileStatus.toString() == 'Draft'` |
| تحصل على القيمة العادية لأي منها | `.primitiveValue`: `BigDecimal` أو `String` أو `LocalDate` أو `Boolean` |
| **تضبط** حقلًا | `nama.set(invoice, 'remarks', 'text')`. وإسناد قيمة عادية (`invoice.remarks = 'text'`) يفشل بالخطأ `GroovyCastException`. ويجوز إسناد قيمة من سجل آخر كما هي: `invoice.remarks = order.remarks` |
| تقارن سجلين | بمعرّفيهما: `invoice.customer?.id == other.customer?.id` |

## البحث عن السجلات وسردها

```groovy
def customer = nama.find('Customer', 'C-0001')                  // by code or id. null when there is none
def order    = nama.find('SalesOrder', body.order)              // also {entityType, id, code}, as a page sends a reference

def orders = nama.list('SalesOrder', [criteria: 'customer.code,Equal,C-0001,AND;', orderBy: 'valueDate desc', pageSize: 20, page: 1])
```

| خيار `nama.list` | معناه |
|---|---|
| `criteria` | نص المعايير الخاص بـ [nama.records](/ar/integration/custom-front-ends-web-apps#namarecords) |
| `orderBy` | معرّف حقل واحد، وبعده ` desc` للترتيب العكسي |
| `pageSize` و `page` | دون `pageSize` تُحمَّل كل السجلات. و `page` تبدأ من 1 |
| `onlyMyDimensions` | `true`: سجلات المحددات التي يحق للمستخدم رؤيتها فقط. والافتراضي `false` |

- **لا تضع أبدًا في `criteria` نصًّا جاء من صفحة.** اختر السجلات بـ `nama.sql.rows` ومعاملاتها، ثم حمّل كل واحد منها بـ `nama.find`.
- `nama.find` يجد أيضًا السجل الذي حفظه الاستدعاء نفسه قبله، بالكود أو بالمعرّف.
- السجلات كائنات كاملة. ولعرض قائمة طويلة، أو مجموع، استخدم استعلامًا.
- **السجل الآتي من `nama.find` أو `nama.list` للقراءة.** و `nama.set` عليه يُرفض. أما تغيير جداوله مباشرة (`order.details.clear()`) فلا يُرفض وهو **خطأ**: يغيّر الأسطر المحفوظة دون أي تحقق. افتحه بـ `nama.edit` أولًا.

## الإنشاء والتعديل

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

| الاستدعاء | ما يفعله |
|---|---|
| `nama.create(type)` و `nama.create(type, values)` | سجل جديد، لم يُحفظ بعد |
| `nama.newLine(record, grid)` و `nama.newLine(record, grid, values)` | سطر جديد لذلك الجدول. **أضفه إلى الجدول بنفسك**، كما في المثال |
| `nama.edit(type, codeOrId)` و `nama.edit(record)` | سجل محفوظ، مفتوح للتعديل. ويُرفض إذا كان للسجل مسودة أو نسخة راجعة من الاعتماد |
| `nama.edit(type, codeOrId, [allowDraft: true])` و `nama.edit(record, [allowDraft: true])` | مثله، ويفتح المسودة أو النسخة الراجعة إن وُجدت |
| `nama.set(target, field, value)` و `nama.set(target, values)` | يضبط حقول سجل أو سطر، بالترتيب المكتوب، ويعيد الهدف |

**ما يقبله `nama.set`**

| الحقل | القيمة |
|---|---|
| رقم | رقم، أو نص هو رقم: `12.5` و `'12.5'`. والحقل الذي يقبل الأعداد الصحيحة يرفض `2.5` |
| نص | أي شيء؛ يُخزَّن نصًّا |
| تاريخ | `'yyyy-MM-dd'` أو `'dd-MM-yyyy'` أو `LocalDate` أو تاريخ من سجل آخر |
| تاريخ ووقت | `'yyyy-MM-ddTHH:mm:ss'` أو `LocalDateTime` أو `nama.now` |
| علامة اختيار | `true` / `false` |
| خيار من قائمة | معرّفه: `'NotStarted'` |
| مرجع | السجل، أو كوده، أو معرّفه، أو `{entityType, id, code}` التي ترسلها الصفحة |
| مرجع يشير إلى أكثر من نوع كيان | السجل، أو `'Customer#C-0001'`، أو `[entityType: 'Customer', code: 'C-0001']` |
| مرفق | `nama.file(name, content)`، أو ما أعاده [`nama.files.upload`](/ar/integration/custom-front-ends-web-apps#namaui-print-openRecord-files-approvals) في الصفحة (في نقطة نهاية، حين ترسله الصفحة في جسم JSON)، أو مرفق من سجل آخر، أو معرّف ملف يحتفظ به نما. والعنوان يُرفض: فالصفحة لا تختار بماذا يتصل الخادم |
| أي حقل | `null` أو النص الفارغ يفرّغه |

- الحقل المتداخل يُكتب بالنقاط، وتُنشأ الكائنات التي في الطريق: `nama.set(customer, 'contactInfo.mobile', '0555')`.
- معرّف الحقل غير الموجود، والكود الذي لا يوجد، والقيمة من نوع خاطئ، كلها تُرفض برسالة تسمّي الحقل.
- الجدول لا يُضبط: أضف إليه أسطرًا بـ `nama.newLine`.

**ما يحصل عليه السجل الجديد وحده.** القيم الابتدائية للكيان نفسه، وعند الحفظ رقمه. ولا يُطبَّق [قالب قيم افتراضية](/ar/platform/everyday-tools/default-values-templates) ولا شيء من منطق حقول الشاشة: أعطِ الدفتر والتوجيه والشركة وكل حقل مطلوب آخر بنفسك.

- **رقم المستند** يأتي من دفتره. و**كود الملف الرئيسي** يأتي من مجموعته `group`، إذا كانت المجموعة ترقّم سجلاتها؛ وإلا فاضبط `code`.
- **الحقول المحسوبة** (مجاميع الأسطر والمستند) تُحسب عند الحفظ.
- **السطر لا يأخذ شيئًا من صنفه.** اضبط وحدته (`quantity.quantity.primeQty.uom`؛ والوحدة الأساسية للصنف هي `item.primaryUOM.baseUnit`)، وسعره وخصوماته: انظر [الأسعار](#lsaar). ودون الوحدة يُرفض الحفظ بالرسالة *Field Item Quantity | UOM is required, can not be empty*.

**السجل المفتوح يجب أن يُحفظ.** السجل الذي فُتح بـ `nama.edit` ولم يُحفظ حين ينتهي الكود يوقف الاستدعاء كله بخطأ، لأن تغييراته كانت ستُخزَّن دون تحقق. فافحص أولًا بـ `nama.find`، واستدعِ `nama.edit` حين تتأكد أنك ستغيّره. وبعد `nama.save` استدعِ `nama.edit` مرة أخرى قبل أن تغيّر السجل من جديد.

**السجل الذي له مسودة.** إذا كان للسجل المحفوظ مسودة، أو أعاده الاعتماد للتعديل، فإن `nama.edit` سيفتح تلك النسخة، بينما يعرض `nama.find` النسخة المحفوظة. لذلك يرفضه `nama.edit` إلا إذا مرّرت `allowDraft: true`. مرّره حين يكون عمل نقطة النهاية إكمال مسودة، كالتي حُفظت من قبل بـ `nama.saveDraft`.

## الحفظ والموافقات والأسئلة

```groovy
def outcome = nama.save(order)                                  // the record is saved as the screen's Save button saves it
if (outcome.waitingForApproval) { /* an approval has started: the record is not final yet */ }
outcome.warnings.each { nama.log(it) }                          // the warnings the screen would show, as text

nama.saveDraft(order)                                           // no validations, no approval
nama.delete(order)                                              // through approvals too
```

بعد `nama.delete` لا تستخدم السجل مرة أخرى في الاستدعاء نفسه.

| النتيجة | ما حدث |
|---|---|
| `waitingForApproval` قيمتها `false` | حُفظ، أو حُذف |
| `waitingForApproval` قيمتها `true` | [تعريف موافقة](/ar/platform/approvals/approvals-system) يشمل السجل. بدأت الموافقة؛ وحتى تنتهي لا يكون السجل المحفوظ نهائيًا، ويبقى السجل المحذوف موجودًا. أخبر المستخدم بذلك |
| الاستدعاء يرمي استثناء | رُفض. والرسالة رسالة نما نفسها، بلغة المستخدم، وتصل إلى الصفحة أو إلى الشاشة وحدها |

**معاملة واحدة.** كل ما يفعله الاستدعاء الواحد يُخزَّن معًا عند نهايته، أو لا يُخزَّن شيء منه. وفي إجراء مسار الكيان يدخل في ذلك حفظ سجل المسار.

**الحفظ أو الحذف المرفوض يتراجع عن الاستدعاء كله، حتى لو التقط الكود الاستثناء.** لا تستخدم `try` لتكمل بعد رفض: افحص قبل الحفظ.

**قاعدة التحقق التي تطرح سؤالًا** (من نوع **تأكيد**) ترفض الحفظ والسؤال رسالته، لأن لا أحد هناك ليجيب. و `nama.save(order, [confirmed: true])` يجيب بنعم عنها كلها؛ و `nama.delete` يأخذ الخيار نفسه. ونقطة النهاية تجيب حينئذ بالرمز **409**، لكي تسأل صفحتها ثم تستدعي مرة أخرى:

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

## الرفض: nama.fail

`nama.fail(message)` يوقف الكود، ويتراجع عن كل ما فعله، ويجيب بالرسالة. وتظهر الرسالة كما كُتبت.

```groovy
def customer = nama.find('Customer', body.customer) ?: nama.fail('There is no such customer', 404)
```

في نقطة النهاية القيمة الثانية هي رمز HTTP: `400` (الافتراضي) أو `403` أو `404`. وفي إجراء مسار الكيان لا أثر لها. استخدم `400` لأي رفض من عندك: فالرمز **409** محجوز للحفظ الذي يسأل سؤالًا، وتجيب عنه الصفحة باستدعاء ثانٍ.

## معرض الملفات

`nama.gallery(record)` يعطي ملفات [معرض الملفات](/ar/platform/documents-and-records/file-gallery) في سجل محفوظ بترتيبها. و`nama.changeGallery(record, change)` يعدّلها ويعطي الملفات كما صارت بعد التعديل.

```groovy
def customer = nama.find('Customer', body.customer) ?: nama.fail('There is no such customer', 404)
def files = nama.gallery(customer)                                  // GalleryItem: id, fileName, fileSize, fileType, attachment, sortOrder
files = nama.changeGallery(customer, [
        add    : [nama.file('visit.txt', body.note)],               // added after the others
        replace: [(files[0]): nama.file('front.jpg', body.photo)],  // the file keeps its place
        delete : files.findAll { it.fileName.toString() == 'old.pdf' },
        order  : [files[1]]])                                       // first; the others keep their order
```

- **دون حفظ السجل**، كما يفعل زر **حفظ** الخاص بالمعرض: فلا تعمل التحققات ولا إجراءات الكيان، ولا يأخذ السجل إصداراً جديداً، ويُضاف إلى سجل إجراءاته سطر واحد من نوع **تعديل معرض الملفات**. وتُحفظ الأجزاء كلها معاً. ويجب أن يكون السجل محفوظاً من قبل، وألا يكون السجل الذي يحفظه إجراء الكيان الخاص به.
- `add` يأخذ ملفات أُنشئت بـ `nama.file`، أو حقول المرفقات في السجلات. و`replace` خريطة من ملف المعرض إلى ملفه الجديد، وضع الملف بين قوسين: `[(file): newFile]`. و`delete` و`order` يأخذان ملفات `nama.gallery` أو معرّفاتها.
- `order` يذكر الملفات التي تريد نقلها فقط: فالملفات غير المذكورة تحتفظ بترتيبها بعدها، والملفات المضافة تأتي في الآخر.
- ومثل بقية `nama`، لا يتقيد بصلاحيات المستخدم على المعرض. فصفحة تطبيق الويب التي تعدّل معرضاً بصلاحيات المستخدم نفسه تستدعي `nama.gallery` في الصفحة بدلاً منه (انظر [الواجهات المخصصة](/ar/integration/custom-front-ends-web-apps)).

## قراءة صورة

`nama.readImage(image, values)` يقرأ قيمًا من صورة، مثل عداد السيارة أو مضخة الوقود، باستخدام نموذج الذكاء الاصطناعي المعرّف في النظام. ويحتاج إلى وحدة الذكاء الاصطناعي، وإلى نموذج يقبل الصور: وهو النموذج المحدد أمامه **يستخدم لقراءة الصور** في [إعدادات وحدة الذكاء الاصطناعي](/ar/modules/ai/ai-configuration)، أو أول نموذج في الجدول إذا لم يُحدَّد أي نموذج.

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

- `image` حقل مرفق في سجل، أو ملف أُنشئ بـ `nama.file`، أو ما أعاده `nama.files.upload` في الصفحة. تُقرأ صور JPG وPNG وWebP، وتُصغَّر الصور الكبيرة ويُعدَّل اتجاهها أولًا.
- `values` خريطة من أسماء تختارها إلى معنى كل منها: وصف، أو خريطة فيها `description` و`type`. والأنواع هي `text` (الافتراضي) و`number` و`date`. وكلما كان الوصف أدق كانت القراءة أفضل.
- يعود كل اسم ومعه قيمته `value` ودرجة الثقة `confidence` من 0 إلى 1. وما كان غير واضح أو غير موجود أو ليس من النوع المطلوب تكون قيمته `null` ودرجة الثقة فيه 0.

::: warning اجعل المستخدم يؤكد القيمة
درجة الثقة تقدير من النموذج نفسه، وليست قياسًا. اعرض القيمة في الصفحة ليؤكدها المستخدم أو يصححها، وتحقق منها في الكود أيضًا: فعداد السيارة مثلًا لا يقل أبدًا عن آخر قراءة له.
:::

- ينتظر الاستدعاء رد النموذج حتى 45 ثانية، وتبقى معاملة قاعدة البيانات مفتوحة أثناء ذلك. اجعل له نقطة نهاية خاصة به، أو استدعه قبل `nama.edit` و`nama.save`.
- إذا لم يوجد نموذج، أو رفض النموذج الطلب أو تأخر، يفشل الاستدعاء برسالة. ولكي يكتب المستخدم القيمة بنفسه في هذه الحالة التقط الخطأ: `try { ... } catch (Exception e) { return [failed: e.message] }`.
- الملف المرفوع الذي قُرئ فقط لا يُحفظ. وللاحتفاظ بالصورة ضعها في حقل مرفق عند حفظ السجل.
- تُرسل الصورة إلى مزوّد النموذج، ويحتسب المزوّد تكلفة كل استدعاء.

## الأسعار

`nama.price` يعطي سعر بيع الصنف بخصومات قوائم الأسعار والعروض وضرائبها.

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

| المعامل | معناه |
|---|---|
| `item` | مطلوب. هو وكل مرجع آخر: السجل، أو كوده، أو معرّفه |
| `customer` و `quantity` و `date` | الافتراضي: دون عميل، و 1، واليوم |
| `uom` | الافتراضي: الوحدة الأساسية للصنف |
| `legalEntity` و `sector` و `branch` و `department` و `analysisSet` | الافتراضي: محددات الدخول |
| `invoiceClassification` و `priceClassifier1` إلى `priceClassifier5` و `revision` و `color` و `size` | إذا كانت الأسعار تعتمد عليها |

الرد فيه حقول `price` في سطر البيع: `unitPrice`، و `price` (الإجمالي قبل الخصومات)، و `discount1` إلى `discount8` و `tax1` إلى `tax4` (لكل منها `percentage` و `value` و `afterValue`)، و `netValue`. وتكون `unitPrice` صفرًا إذا لم يجد نما سعرًا؛ والصنف أو العميل غير المعروف يُرفض.

والرد هو نفسه ما يعطيه [`nama.lookups.itemPrice`](/ar/integration/custom-front-ends-web-apps#namalookupsitemPrice) للصفحة للصنف والعميل والكمية أنفسها؛ واستدعاء الصفحة يأخذ أيضًا توجيه مستند. وحين يهمّ السعر اجعل نقطة النهاية هي التي تطلبه: فالسعر الذي ترسله الصفحة يستطيع مستخدمها تغييره.

## SQL

```groovy
def rows  = nama.sql.rows('select code, name1 from Customer where {xIN,code,codes} order by code', [codes: ['C-1', 'C-2']])
def first = nama.sql.first('select top 1 id, code from SalesOrder where customer_id = {customer} order by valueDate desc', [customer: customer.id])
def count = nama.sql.value('select count(*) from SalesOrder where salesMan_id = {loginEmployeeId}')
def same  = nama.sql.file('reports/top-items', [fromDate: body.fromDate])          // server/reports/top-items.sql of the app
```

- جملة `SELECT` واحدة فقط. والمتغيرات ومعاملات الجلسة (`loginUserId` و `accessibleBranchIds` و ...) والجمل المرفوضة هي نفسها التي في [نقاط نهاية SQL](/ar/integration/custom-front-ends-web-apps#nqT-nhy-SQL). ويجوز أن تكون المعاملات قيمًا من سجل (`customer.id` و `order.valueDate`).
- `rows` قائمة من Maps (`row.code`)، و `first` Map واحدة أو `null`، و `value` العمود الأول من الصف الأول أو `null`.
- الاستعلام يرى ما حفظه الاستدعاء نفسه قبله.
- النتيجة التي تتجاوز حد الصفوف تُرفض، ولا تُقتطع.
- **لا تضع أبدًا قيمة في نص الاستعلام**: `"... where code = '$code'"` يُرفض. استخدم معاملًا.
- لا يوجد استدعاء يغيّر الجداول. غيّر السجلات بـ `nama.edit` و `nama.save`.

## نموذج الطباعة كملف

`nama.formFile(record, options)` يطبع سجلًا محفوظًا ويعيد الملف، لحقل مرفق أو لمعرض الملفات أو لبريد إلكتروني.

```groovy
def pdf = nama.formFile(invoice)                                    // the form Nama chooses, as PDF
def word = nama.formFile(invoice, [form: 'SI-A4', format: 'DOCX'])  // form: a Report Definition code or id

nama.email(to: invoice.customer, subject: "Invoice ${invoice.code}", attachments: [pdf], about: invoice)
```

- **`format`** هو `PDF` (الافتراضي) أو `DOCX` أو `XLSX` أو `PPTX`.
- **يتقيد بصلاحيات الطباعة للمستخدم الذي سجّل الدخول**، بخلاف بقية `nama`: ما يرفضه زر الطباعة لهذا المستخدم (لا يملك صلاحية الطباعة، أو سجل لا يُطبع بعد، أو حد عدد مرات الطباعة، أو PDF فقط) يُرفض هنا بالرسالة نفسها.
- **كل ملف يُحسب مرة طباعة**، عندما ينتهي الاستدعاء بنجاح. والاستدعاء الذي يفشل لا يحسب شيئًا. لذلك فالمستخدم المسموح له بطباعة السجل مرة واحدة لا يستطيع طباعته بنفسه بعد أن أنشأ الكود ملفه.
- يعيد النموذج المختار وحده، دون النماذج المرتبطة به.
- يطبع البيانات المحفوظة: بعد `nama.edit` استدع `nama.save` أولًا.

## البريد الإلكتروني والإشعارات

```groovy
nama.email(to: ['someone@example.com', order.customer], subject: "Order ${order.code}", body: '<p>Thank you</p>',
        attachments: [nama.file('order.csv', csvText)], about: order)

nama.notify(to: order.salesMan, title: "Order ${order.code} was confirmed", about: order)
```

| المعامل | `nama.email` | `nama.notify` |
|---|---|---|
| `to` | عنوان، أو موظف (سجل أو كود)، أو عميل أو سجل آخر فيه بيانات اتصال، أو قائمة منها | موظف (سجل أو كود)، أو سجل مستخدم، أو قائمة منها |
| `subject` / `title` | نص | نص، مطلوب |
| `body` | HTML أو نص | HTML أو نص. ودونه يظهر العنوان |
| `attachments` | ملفات صُنعت بـ `nama.file` أو `nama.formFile`، أو حقول مرفقات من سجلات | |
| `about` | السجل الذي تخصه الرسالة. الافتراضي: تطبيق الويب، أو سجل المسار | السجل الذي يفتحه الإشعار. والافتراضي نفسه |
| `from` | أحد المرسلين في إعدادات البريد الإلكتروني | |

- كلاهما يُخزَّن مع بقية الاستدعاء، وترسله مهام نما في الخلفية بعد قليل. والاستدعاء الذي يفشل لا يرسل شيئًا.
- `nama.email` يجيب بقائمة العناوين. والسجل الذي ليس له عنوان يُترك ويُذكر في سجل الخادم: والقائمة الفارغة تعني أن لا بريد سيُرسل.
- `nama.notify` يجيب بعدد من أُشعروا.

## مكتبات أخرى

| الحاجة | استخدم |
|---|---|
| JSON | Jackson: `new com.fasterxml.jackson.databind.ObjectMapper()` و `writeValueAsString(map)` و `readValue(text, Map)`. **`groovy.json` غير مثبّتة مع نما**: `import groovy.json.JsonOutput` لا يُترجم |
| استدعاء خدمة أخرى | `java.net.http.HttpClient` الخاصة بالـ JDK. أعطِ كل طلب `timeout`: فالاستدعاء يُبقي معاملة قاعدة البيانات مفتوحة وهو ينتظر |
| مفتاح أو كلمة مرور | لا تضعه أبدًا في ملف من ملفات التطبيق. اقرأه من خيار Java في الخادم، `System.getProperty('accountant.key')`، يُضبط بـ `-Daccountant.key=...` |
| التواريخ | `java.time` (`LocalDate` و `Duration`) و `groovy-datetime`. أما `groovy-xml` و `groovy-sql` و `groovy-templates` وبقية وحدات Groovy فغير مثبّتة |

## بقية الاستدعاءات

| الاستدعاء | يعطي |
|---|---|
| `nama.user` | سجل المستخدم الذي سجّل الدخول |
| `nama.employee` | موظف المستخدم، أو `null` |
| `nama.legalEntity` و `nama.sector` و `nama.branch` و `nama.department` و `nama.analysisSet` | محددات الدخول، أو `null` |
| `nama.lang` | `'ar'` أو `'en'` |
| `nama.today` و `nama.now` | التاريخ؛ والتاريخ مع الوقت |
| `nama.file(name, content)` | ملف من bytes، أو من نص (يُخزَّن UTF-8)، أو من input stream، لحقل مرفق أو لبريد إلكتروني |
| `nama.formFile(record, options)` | نموذج الطباعة لسجل كملف: انظر «نموذج الطباعة كملف» أعلاه |
| `nama.toMap(record, fields)` | Map بالحقول المطلوبة، جاهزة لتُعاد إلى الصفحة: `nama.toMap(order, ['code', 'customer', 'money.netValue'])`. المرجع يصير `{entityType, id, code, name1, name2}`، ومجموعة الحقول (`money`، أو سطر) Map بحقولها هي، والمرفق `{id, fileName, size}` |
| `nama.log(message)` | يكتب في سجل الخادم، وأمامه اسم نقطة النهاية أو الإجراء |

الخيار أو المعامل المكتوب خطأً (`nama.list('Customer', [orderby: 'code'])`) يُرفض مع قائمة الأسماء المعروفة.

## رسائل قد تظهر لك

| الرسالة | السبب | ما العمل |
|---|---|---|
| «لا يمكن تغيير الحقل {0} لأن السجل {1} غير مفتوح للتعديل. احصل عليه باستخدام nama.edit بدلًا من nama.find، واستدع nama.edit مرة أخرى بعد كل حفظ» | `nama.set` على سجل من `nama.find` أو `nama.list`، أو على سجل حُفظ بالفعل في هذا الاستدعاء | افتحه بـ `nama.edit` |
| «تم فتح السجل {0} باستخدام nama.edit ولم يتم حفظه. استدع nama.save بعد تعديله، أو استخدم nama.find لقراءته فقط» | انتهى الكود وسجل مفتوح لم يُحفظ؛ ولم يُخزَّن شيء من الاستدعاء | احفظه، أو اقرأه بـ `nama.find` |
| «لا يمكن استخدام {0} مع السجل {1} لأن نما يقوم بحفظه بالفعل. غيّر حقوله مباشرة، أو باستخدام nama.set، في إجراء يعمل قبل الحفظ» | إجراء مسار كيان استدعى `nama.edit` أو `nama.save` أو `nama.saveDraft` أو `nama.delete` على سجل مساره نفسه | استخدم معه `nama.set`، في إجراء يعمل قبل الحفظ |
| «السجل {0} له مسودة، أو نسخة راجعة من الاعتماد، و nama.edit سيفتح هذه النسخة. لتعديلها استدع nama.edit مع allowDraft: true» | `nama.edit` على سجل له مسودة أو نسخة راجعة | اطلب من المستخدم إنهاء المسودة أولًا، أو مرّر `allowDraft: true` إذا كان المطلوب تعديلها |
| «الملف المرفوع {0} غير موجود. ارفعه مرة أخرى باستخدام nama.files.upload» | لم يعد الملف على الخادم، أو لم يصل كائنه في جسم JSON لهذا الاستدعاء، أو الكود ليس نقطة نهاية لتطبيق ويب | ارفع الملف مرة أخرى، وأرسل في الجسم ما أعاده `nama.files.upload` |
| «لا يوجد حقل {0} في {1}» | معرّف حقل ليس في السجل | خذ المعرّف من نموذج البيانات |
| «لم يتم العثور على سجل بالكود أو المعرف {0} للحقل {1}» | `nama.set` لمرجع بكود لا يوجد | راجع الكود؛ لا يُحفظ شيء دونه |
| «القيمة {0} غير صالحة للحقل {1}» | نص ليس رقمًا، أو كسر في حقل أعداد صحيحة، أو علامة اختيار ليست true ولا false، أو تاريخ بصيغة أخرى | انظر [ما يقبله nama.set](#lnsh-wltaadyl) |
| «{0} جدول، لذلك لا يمكن تغيير قيمته مباشرة. أضف إليه سطورًا باستخدام nama.newLine» | `nama.set(order, 'details', ...)` | أضف أسطرًا بـ `nama.newLine` |
| «{0} ليس به معامل باسم {1}. المعاملات المتاحة: {2}» | خيار مكتوب خطأً | استخدم أحد الأسماء المذكورة |
| «نص الاستعلام المرسل إلى nama.sql به قيم مدمجة داخله. اكتبه بين علامتي تنصيص مفردتين مع متغيرات مثل {0}، ومرر القيم في المعامل الثاني» | كُتب الاستعلام بين علامتي تنصيص مزدوجتين وفيه `${...}` | اكتبه بين علامتي تنصيص مفردتين بمتغيرات `{name}` |
| «nama.sql.file يعمل في endpoints تطبيقات الويب فقط. اكتب الاستعلام داخل السكربت باستخدام nama.sql.rows» | `nama.sql.file` في إجراء مسار كيان | ضع الاستعلام في السكربت |
| «لم يتم العثور على {0} بالكود أو المعرف {1}» | `nama.price` بصنف أو عميل أو وحدة لا توجد | راجع الكود |
| «{0} ليس به بيانات اتصال، لذلك لا يمكن إرسال بريد إلكتروني إليه» | `to` في `nama.email` سجل من نوع ليست له بيانات اتصال | مرّر عنوانًا أو موظفًا أو عميلًا |
| «يمكن إرسال الإشعار إلى موظف أو مستخدم فقط، و{0} ليس أيًا منهما» | `to` في `nama.notify` سجل من نوع آخر | مرّر الموظف أو المستخدم |
| «لم يتم العثور على موظف بالكود أو المعرف {0} لاستلام الرسالة» | `to` في `nama.email` أو `nama.notify` كود لا يحمله أي موظف | راجع الكود |
| «يمكن أن يرد nama.fail بالحالة 400 أو 403 أو 404 فقط، وليس {0}» | رمز آخر في `nama.fail` | استخدم أحد الثلاثة |
| «احفظ السجل أولاً، وسيتم حفظ معرض الملفات معه» | `nama.changeGallery` على سجل لم يُحفظ قط | احفظه أولاً بـ `nama.save` |
| «ملف nama.changeGallery يُنشأ بـ nama.file أو يؤخذ من حقل مرفق، وليس {0}» | `add` أو `replace` فيه شيء آخر، كنص مثلاً | أنشئ الملف بـ `nama.file` |
| «ترتيب nama.changeGallery يذكر {0}، وهو ليس ملفًا في معرض الملفات هذا أو سيُحذف» | `order` يذكر ملفاً في سجل آخر، أو ملفاً يحذفه `delete` | خذ الملفات من `nama.gallery` للسجل نفسه |
| «لا يوجد نموذج ذكاء اصطناعي معرّف. أضف نموذجًا إلى تعريفات النماذج في إعدادات الذكاء الاصطناعي» | `nama.readImage` ولا يوجد في الجدول سطر فيه المزوّد واسم النموذج والمفتاح | عرّف نموذجًا يقبل الصور |
| «لم يتمكن نموذج الذكاء الاصطناعي من قراءة الصورة: {0}» | رفض المزوّد الاستدعاء: مفتاح خاطئ، أو رصيد منتهٍ، أو نموذج لا يقبل الصور | اقرأ السبب في آخر الرسالة؛ وإن كان السبب هو النموذج فحدد **يستخدم لقراءة الصور** أمام نموذج آخر |
| «لم يرد نموذج الذكاء الاصطناعي خلال {0} ثانية» | النموذج بطيء، أو لا يستطيع الخادم الوصول إلى المزوّد | حاول مرة أخرى، أو استخدم نموذجًا أسرع |
| «الملف {0} ليس صورة يمكن قراءتها. استخدم صورة JPG أو PNG أو WebP» | ملف من نوع آخر، مثل PDF أو صورة HEIC من iPhone | أرسل أحد الأنواع الثلاثة |
| «يطبع nama.formFile بصلاحيات المستخدم الحالي، وهذا الكود يعمل بدون مستخدم» | الكود يعمل بدون مستخدم سجّل الدخول، كما في بعض المهام المجدولة | استدعه حيث يوجد مستخدم سجّل الدخول |
| «لا يمكن أن ينشئ nama.formFile ملفًا بالصيغة {0}. الصيغ المتاحة: {1}» | قيمة أخرى في `format` | استخدم إحدى الصيغ المذكورة |
| «السجل {0} به تعديلات غير محفوظة، والنموذج يطبع البيانات المحفوظة. استدع nama.save قبل nama.formFile» | `nama.formFile` بين `nama.edit` و `nama.save` | احفظ السجل أولًا |
| «لا يوجد نموذج طباعة بالكود أو المعرف {0}» | `form` ليس كود تعريف تقرير | راجع الكود |
| «{0} ليس نموذج طباعة للنوع {1}» | `form` تقرير، أو نموذج لنوع سجل آخر | استخدم نموذج طباعة لنوع السجل نفسه |
| «لا يوجد نموذج طباعة مناسب للسجل {0}» | لم يُذكر `form` ولا يوجد نموذج يناسب السجل | عرّف نموذج طباعة لهذا النوع، أو اذكر نموذجًا في `form` |
