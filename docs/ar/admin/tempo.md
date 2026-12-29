
# دليل لغة Tempo

يُقدّم هذا الدليل **لغة Tempo**، التي طوّرها **فريق نما**، لمساعدة المنفّذين في إنشاء رسائل ديناميكية للـ**عملاء** والـ**موظفين** والـ**موردين**. تُستخدم Tempo في مخرجات متنوعة مثل **الإشعارات** والـ**بريد الإلكتروني** ورسائل **SMS** و**رسائل خطأ التحقق**.

## ما هي Tempo؟

تتيح لك Tempo تضمين قيم ديناميكية في قوالب نصية. مثلًا، لعرض رسالة خطأ تفيد بأن موظفًا لا يمكنه أخذ أكثر من خمسة أيام إجازة، يمكنك تضمين اسم الموظف ديناميكيًا:

```tempo
Employee {employee.name1} cannot take more than five days of vacation.
```

إذا أردت تضمين رابط تشعبي لسجل الموظف:

```tempo
{link(employee)}
```

---

## كيفية اكتشاف أسماء الحقول

للعثور على أسماء الحقول في أي شاشة:

1. اضغط `CTRL + ALT + I`
2. انقر بزر الفأرة الأيمن على أي حقل لرؤية **المعرّف الداخلي** و**اسم الجدول** و**اسم العمود**

---

## استخدام محرّر Tempo على الويب

توفّر نما محرّرًا عبر الويب لكتابة صياغة Tempo واختبارها:

* يدعم **الإكمال التلقائي** بالضغط على `Ctrl + Space`
* يفحص **الصياغة** أثناء الكتابة

👉 جرّبه هنا: [Tempo Editor](https://www.namasoft.com/tempo.html)
![Tempo Editor](images/tempo-editor.png)

---

## متى تستخدم Tempo

يمكن استخدام Tempo في سياقين رئيسيين:

::: tip نمطا الاستخدام

1. **نتائج الاستعلام (Query Results)**
   تُستخدم في لوحات المعلومات والإشعارات المستندة إلى استعلام أو رسائل التحقق التي تتضمن استعلامًا.

2. **عرض السجل (Record Rendering)**
   تُستخدم في الرسائل المستندة إلى الكيان (مثل الموافقات والمسارات) للوصول المباشر إلى حقول السجل.

**الفرق الرئيسي**:
لا يمكن الوصول إلى الحقول المتداخلة (مثل `customer.group.code`) إلا في وضع السجل. في وضع نتائج الاستعلام، لن يعمل هذا النوع من التنقل كما هو متوقع.
:::

وهذان النمطان يصفان كيف يحصل القالب على *قيمه*. أما أين **تكتبه** فمسألة أخرى، والمواضع أكثر من
التنويهات والتقارير:

- **قوالب التنويهات والموافقات** ورسائل التحقق — الموطن التقليدي لـ Tempo.
- **التقارير**، عبر دوال `NamaRep` الموصوفة في
  [مرجع NamaRep](/ar/platform/reports/reports-namarep-reference).
- **تعديل الشاشات ← تنويهات و اجرائات ← قالب الوصلة** — العمود الذي يحوّل القالب إلى **زر على
  الشاشة**. فما يُخرجه القالب يُفتح بوصفه وصلة، فقد يكون عنوانًا عاديًّا تُستبدل فيه قيم السجل
  (`https://www.google.com/search?q={name2}`)، أو وصلة إلى سجل آخر، أو مُنشئًا يفتح مستندًا جديدًا
  مملوءًا مسبقًا. راجع
  [إضافة أزرار إلى الشاشة](/ar/platform/screen-modifier/screen-modifier-action-buttons).

---

## نظرة عامة على صياغة Tempo

### 1. الوصول إلى حقول السجل

* استخدم `{fieldName}` لعرض حقل من السجل الحالي:

```tempo
This Employee's Arabic name is {name1}
```

* للسجلات المرتبطة (مثل موظف في طلب إجازة):

```tempo
This Employee's Arabic name is {employee.name1}
```

* للمراجع غير المباشرة (مثل موظف في حقل `subsidiary`):

```tempo
This Employee's Arabic name is {subsidiary.$toReal.name1}
```

#### أسماء محجوزة في Tempo

تقارن Tempo النص الذي بين الأقواس بكلماتها المحجوزة قبل أن تعامله كحقل أو كعمود في الاستعلام. فإذا كان النص كله إحدى الكلمات
التالية، بأي حالة أحرف، نفّذت Tempo الكلمة ولم تعرض الحقل أو العمود الذي يحمل هذا الاسم أبدًا، ولا تظهر أي رسالة خطأ. وينطبق
الأمر نفسه على `%{…}%` عند استعمال الأقواس المتوافقة مع CSS.

| النوع | الكلمات المحجوزة |
|---|---|
| الكتل | `comment`، `tempo` |
| الجداول | `table`، `row`، `cell`، `opentable`، `closetable` |
| الرسائل | `msg`، `openmsg`، `closemsg`، `sendto`، `subject` |
| المفاتيح والعلامات | `enter`، `newwindow`، `openinnewwindow`، `directlinks`، `shortlinks`، `plainlinks`، `usenewguiforlinks`، `dynamiccriteria`، `@rownumber`، `creatorvalue` |
| الروابط | `approvelink`، `rejectlink`، `returnlink`، `escalatelink`، `escalatetodirectsupervisorlink`، `returntoprevioussteplink`، `listviewlink`، `listcriteria`، `parammultivalue` |
| طلبات HTTP | `httprequest`، `requesturl`، `requestmethod`، `contenttype`، `charset`، `headername`، `headervalue`، `paramname`، `paramvalue`، `bodypartname`، `bodypartvalue`، `fullbody`، `requestdescription1`، `requestdescription2`، `requestrelatedtoid1`، `requestrelatedtoid2` |
| كلمات الإغلاق | `end`، `endif`، `endloop`، `endtable`، `endrow`، `endcell`، `endcomment`، `endmsg`، `endsendto`، `endsubject`، `endlink` وباقي كلمات `end…` التي تغلق كتلة |

- أشدها ضررًا `{comment}`: فهو يخفي كل ما بعده حتى `{endcomment}` أو حتى نهاية الكتلة التي تحتويه، ومن ذلك وسوم HTML
  الختامية. ففي عنصر HTML يدور على الصفوف يصير كل صف متداخلًا داخل الصف الذي قبله.
- النص الذي يبدأ بـ `else` بين الأقواس، مثل `{elseValue}`، يُقرأ على أنه `else` تابع لـ `{if…}`.
- الاسم الذي *يبدأ* فقط بكلمة محجوزة حقل عادي: `{commentText}` و`{subjectLine}` و`{endDate}` تعمل، وكذلك المسار
  `{customer.comment}`.

ولعرض عمود في الاستعلام اسمه كلمة محجوزة، غيّر اسمه في الاستعلام (`SELECT a.comment AS decisionNote`) واكتب
`{decisionNote}`.

---

### 2. كتابة التعليقات

لإضافة تعليقات في كود Tempo:

```tempo
{comment} This was written by Khaled {endcomment}
```

---

### 3. تعطيل تحليل Tempo

إذا أردت منع تحليل القالب بأكمله أو جزء منه:

```html
<notempo/>
```

---

### 4. تحليل حقل كقالب Tempo

لتحليل محتوى حقل (مثل الملاحظات) كقالب Tempo:

```tempo
{tempo}{customer.remarks}{endtempo}
```

---

### 5. إفلات الأقواس المعقوفة

إذا أردت عرض `{code}` حرفيًا دون تفسيره:

```
\{code\}
```

---

### 6. أقواس متوافقة مع CSS

لتجنب مشكلات العمل مع HTML/CSS، فعّل الأقواس المتوافقة مع CSS:

```html
<useCSSFriendlyBrackets/>
```

يمكنك حينئذٍ الكتابة بهذا الشكل:

```tempo
%{code}%
```

بدلًا من:

```tempo
{code}
```

---

### 7. التعامل مع أخطاء المحرّر

أحيانًا يُبلّغ محرّر Tempo بشكل خاطئ عن صياغة صحيحة. يمكنك إضافة البادئة `#` لتجاهل الخطأ:

غير صحيح (يعرض المحرّر خطأ):

```tempo
{time.$hours}
```

المصحَّح:

```tempo
{#time.$hours}
```

---

### 8. إنشاء فواصل أسطر

استخدم `{enter}` لإدراج فاصل سطر في رسائل HTML:

```tempo
Line 1{enter}
Line 2
```

## إنشاء الروابط التشعبية في Tempo

### 1. رابط لحقل أو سجل

يمكنك إنشاء روابط قابلة للنقر للحقول أو السجلات باستخدام أسلوبين:

#### **الأسلوب الأول: رابط أساسي (يعرض الحقل كرابط)**

استخدم دالة `link()` لتحويل الحقل نفسه إلى رابط تشعبي:

```tempo
{link(targetField)}
```

**مثال:**
لإنشاء رابط لسجل العميل:

```tempo
{link(customer)}
```

---

#### **الأسلوب الثاني: رابط بعنوان مخصص**

استخدم `titledlink()` مع محتوى رابط مخصص:

```tempo
{titledlink(targetField)} Your custom link text {endlink}
```

**مثال:**
لعرض رابط عميل بالعنوان "Current Customer code is ABC":

```tempo
{titledlink(customer)} Current Customer code is {code} {endlink}
```

---

### 2. الروابط النسبية للإشعارات على الويب

عند إنشاء روابط للإشعارات (وليس البريد الإلكتروني)، استخدم المسارات النسبية للحصول على أفضل سلوك:

#### **استخدم `{shortlinks}` أو `{directlinks}`**

* `{shortlinks}`: ينشئ روابط نسبية استنادًا إلى صفحة الويب الحالية
* `{directlinks}`: ينشئ أيضًا روابط نسبية لكنه يتيح وصولًا أكثر مباشرة

> ⚠️ هذه **غير** مناسبة لرسائل البريد الإلكتروني.

**مثال 1 – استخدام `{shortlinks}`**:

```tempo
{shortlinks}
The user {#firstAuthor.name2} created the document {#code}
```

**مثال 2 – استخدام `{directlinks}`**:

```tempo
{directlinks}
The user {#firstAuthor.name2} created the document {link($this)}
```

---

### 3. الربط من نتائج الاستعلام

إذا كنت ترسل إشعارًا استنادًا إلى استعلام:

```tempo
{titledlink(entityType, id)} {code} {endlink}
```

يربط هذا بالسجل المحدَّد بـ`entityType` و`id`، مستخدمًا كود السجل كعنوان مرئي.

---

### 4. فتح السجل في قائمة أو عرض محدد

يمكنك تخصيص طريقة فتح الرابط بتحديد معاملات إضافية. `menu` و`view` يحددان القائمة والعرض اللذين يُفتح فيهما السجل. أضف `newwindow="true"` لفتح الرابط في نافذة جديدة، واتركه لفتحه في النافذة نفسها:

```tempo
{link(record, menu="MenuCode", newwindow="true", view="ViewName")}
```

أو بعنوان مخصص:

```tempo
{titledlink(record, menu="MenuCode", newwindow="true", view="ViewName")}
Link Content Here
{endlink}
```

**مثال:**
فتح سجل موظف في نافذة جديدة عبر قائمة وعرض محددين:

```tempo
{link(employee, menu="NewEmp", newwindow="true", view="NewEmpsView")}
```

مع عنوان:

```tempo
{titledlink(employee, menu="NewEmp", newwindow="true", view="NewEmpsView")}
Employee code {code}, Name {name1}
{endlink}
```

---

### 5. استخدام عنوان URL أساسي محدد لجميع الروابط

لإجبار جميع الروابط على استخدام عنوان خادم معين، استخدم الوسم `{appurl()}` في **بداية** القالب:

```tempo
{appurl("http://crm7.namasoft.com:8080/erp/")}
```

يضمن هذا أن جميع الروابط اللاحقة تستند إلى العنوان المقدَّم.

---

### 6. رابط لحجز موعد فني

تُنتج `createappointment` رابطاً يفتح شاشة **إنشاء موعد فني** (تقويم حجز مواعيد الفنيين) وفيها القسم الوظيفي والإجراء الفني ومستند «بناءا على» مملوءة سلفاً. وهي لا تملأ إلا ما تمرّره، فللحجز على السجل الحالي مرِّر `entityType` و`id` الخاصين به كما في المثال. فتوفّر على فريق الحجز البحث عن المستند الذي بيعت عليه الزيارة.

```tempo
{createappointment(technicianProcedure="01",departmentSection="01",fromDocType=entityType,fromDocCodeOrId=id)}
```

| المُدخل | ما يملؤه |
|---|---|
| `departmentSection` | القسم الوظيفي، بكوده أو معرّفه |
| `technicianProcedure` | الإجراء الفني، بكوده أو معرّفه |
| `fromDocType` | نوع مستند «بناءا على»، مثل `entityType` للسجل الحالي أو ثابت مثل `"SalesInvoice"`. ولا يُستخدم إلا مع `fromDocCodeOrId` |
| `fromDocCodeOrId` | كود مستند «بناءا على» أو معرّفه |

* كل المدخلات اختيارية، ولا يُفرَّق في أسمائها بين الحروف الكبيرة والصغيرة.
* يمكن أن تكون كل قيمة ثابتاً (`"01"`) أو حقلاً من السجل (`id` أو `code` أو `ref1.code`).
* المُدخل الذي تخرج قيمته فارغة لا يُضاف إلى الرابط. وفي التقويم، القيمة التي لا يُعثر عليها تترك حقلها فارغاً.

والناتج **عنوان URL مجرد** لا رابط قابل للنقر، فتضعه كما هو في رسالة SMS، أو تحيطه بوسم رابط HTML في البريد الإلكتروني أو الإشعار:

```tempo
الفاتورة {code} للعميل {customer.name1} تحتاج زيارة تركيب.
<a href="{createappointment(technicianProcedure="01",departmentSection="01",fromDocType=entityType,fromDocCodeOrId=id)}">احجزها الآن</a>
```

والاستدعاء نفسه يصلح زراً على المستند: ضع `{OpenInNewWindow}` يليه الاستدعاء في **قالب الوصلة** بسطر من صلاحيات الإجراءات في تعديل الشاشات. انظر قسم «زر على المستند» في [تقويم الحجز](/ar/modules/crm/technician-appointments/crm-technician-appointment-calendar).

ولما يحدث حين يُفتح التقويم، انظر [تقويم الحجز](/ar/modules/crm/technician-appointments/crm-technician-appointment-calendar).

---

### 7. فتح الروابط في الواجهة الجديدة

الرابط في التنبيه يشير إلى عنوان الخادم، وفي التركيبة التي أُوقف فيها خيار **البدء دائما بال GUI الجديد** يفتح هذا العنوان الواجهة القديمة. فالمستخدم الذي يقرأ التنبيه من داخل الواجهة الجديدة، أو يضغط الرابط في بريد إلكتروني، يصل إلى السجل في الواجهة القديمة. وخيار **استخدام الGUI الجديد دائماً (يمنع الوصول إلى الGUI القديم)** في [الإعدادات العامة](/ar/platform/global-config/global-config-appearance#bd-ltshGyl-wltnql) يحل ذلك، لكنه يغلق الواجهة القديمة أمام كل المستخدمين، وهذا أكثر من اللازم ما دامت بعض الشاشات أو بعض المستخدمين يحتاجونها.

اكتب `{useNewGUIForLinks}` مرة واحدة في أي موضع من القالب، فتفتح روابط هذا القالب في الواجهة الجديدة:

```tempo
{useNewGUIForLinks}
عزيزنا {customer.name1}،
تم اعتماد فاتورتكم {code}: {link($this)}
```

ويسري على روابط السجلات (`link` و`titledlink` و`flow`) وروابط الإنشاء (`creator`) وروابط التقارير وروابط شاشات العرض ورابط حجز موعد فني. ولا يغيّر شيئاً غير ذلك: تبقى الواجهة القديمة متاحة لمن يستخدمها، وتظل روابط القوالب التي لا تحوي الوسم كما كانت. ومع `{appurl()}` تستخدم الروابط العنوان الذي حددته وتفتح عليه الواجهة الجديدة.

::: info روابط لا يمسّها
- **روابط الاعتماد** (`{approvelink}` و`{rejectlink}` وأخواتها) تفتح صفحة تأكيد خاصة بها، وهي واحدة أياً كانت الواجهة التي يعمل عليها المستخدم.
- **روابط المرفقات والصور** تنزّل ملفاً ولا تفتح شاشة.
- **الروابط النسبية** المصنوعة بـ `{shortlinks}` أو `{directlinks}` لا تحمل عنوان الخادم، فتظل تفتح في الواجهة التي يعمل عليها المستخدم بالفعل.
:::

## استخدام الحلقات (Loops) في Tempo

### التكرار على بيانات متكررة (مثل تفاصيل المستند)

لعرض قائمة من الصفوف المتكررة (مثل الأصناف في مستند)، استخدم كتلة `loop`:

```tempo
{loop(details)}
  Loop content here
{endloop}
```

**مثال:**
عرض كود كل صنف واسمه بالعربية والكمية والقيمة الصافية في فاتورة مبيعات:

```tempo
{loop(details)}
{@rownumber} - {#details.item.item.code} - {#details.item.item.name2} - {#details.quantity.quantity.primeQty.value} - {#details.price.netValue}
{endloop}
```

---

### الوصول إلى حقول SQL في مجموعات التفاصيل

للوصول إلى حقول SQL (`sqlField1`، `sqlField2`، إلخ) ضمن مجموعات التفاصيل، فعّلها أولًا:

```tempo
{enableDetailSqlFields(details)}
{loop(details)}
  {ifequal(details.sqlField1,'APPROVED')}
  {endif}
{endloop}
```

---

### رصيد الإجازات المتبقي

لحساب رصيد الإجازات المتبقي للموظف:

```tempo
{vacationRemainder(employeeIdOrCode, vacationTypeCodeOrId)}
{vacationConsumed(employeeIdOrCode, vacationTypeCodeOrId)}
{vacationAssigned(employeeIdOrCode, vacationTypeCodeOrId)}
```
```tempo
{vacationRemainder(employeeIdOrCode, vacationTypeCodeOrId, atDate)}
{vacationConsumed(employeeIdOrCode, vacationTypeCodeOrId, atDate)}
{vacationAssigned(employeeIdOrCode, vacationTypeCodeOrId, atDate)}
```

**أمثلة:**
```tempo
Employee {name1} has {vacationremainder(id, "001")} days remaining
Employee {name1} has {vacationremainder(id, "001", "2024-12-28")} days remaining
Employee {name1} has {vacationremainder("E00147", "ffff0001-8d64-70c9-e300-0000ff2854df")} days remaining
```

### أشكال الحلقات

#### 1. **السطر الأخير فقط**

التكرار على السطر الأخير فقط:

```tempo
{loop(details, last)}
  Last line content
{endloop}
```

---

#### 2. **نطاق من الأسطر**

التكرار على نطاق محدد من أرقام الأسطر:

```tempo
{loop(details, 2, 3)}
  From line 2 to 3
{endloop}
```

---

#### 3. **من سطر محدد حتى النهاية**

التكرار من سطر بداية حتى السطر الأخير:

```tempo
{loop(details, 5)}
```

> هذا مكافئ لـ:

```tempo
{loop(details, 5, last)}
```

---

### العدّادات اليدوية

يمكنك تعريف عدّاداتك الخاصة والتحكم فيها لترقيم الصفوف المخصص والمرجعية:

#### صياغة العدّاد

```tempo
{incrementcounter(counterName)}
{decrementcounter(counterName)}
{countervalue(counterName)}
```

#### الاستخدام في Quick Creators

لاستخدام العدّاد في تعبير الصف:

```tempo
{r(@@counterName)}
```

---

### مثال كامل: إنشاء تحويل مخزني من MnOrder

يوضّح هذا المثال:

* حلقة على `spareParts`
* تخطي الصفوف التي تكون فيها `spareParts.n1` مساوية لـ true
* استخدام عدّاد يدوي `c1`
* ملء نموذج إنشاء تحويل مخزني

```tempo
{creator(entity="StockTransfer", menu="StockTransDocumentsStockTransferReq", title="Create StockTransferReq", newwindow="true")}

{f("book")}{v("STR01")}
{f("term")}{v("STR02")}
{f("branch")}{v("MS")}
{f("warehouse")}{v("W001")}
{f("toWarehouse")}{v(spareParts.warehouse.code)}
{f("toLocator")}{v(spareParts.location.code)}

{loop(spareParts)}
  {ifnot(spareParts.n1)}
    {incrementcounter(c1)}
    {f("details.item.item")}{v(spareParts.sparePart.code)}{r(@@c1)}
    {f("details.quantity.quantity.primeQty.value")}{v(spareParts.quantity)}{r(@@c1)}
    {f("details.quantity.quantity.primeQty.uom")}{v(spareParts.uom.code)}{r(@@c1)}
    {f("details.specificDimensions.warehouse")}{v("W001")}{r(@@c1)}
    {f("details.toWarehouse")}{v(spareParts.warehouse.code)}{r(@@c1)}
    {f("details.toLocator")}{v(spareParts.location.code)}{r(@@c1)}
  {endif}
{endloop}

{endcreator}
```

### مثال 2: إنشاء طلب تحويل مخزني من SalesOrder إذا لم يكن الحقل totalUnsatisfiedQty صفرًا

يوضّح هذا المثال استخدام جمل if.

```tempo
{if(totalUnsatisfiedQty)}
   {creator(entity="StockTransferReq")}
      {f("book")}{v("STR01")}
      {f("term")}{v("STR02")}
      {f("fromDoc#type")}{v(entityType)}
      {f("fromDoc#code")}{v(code)}
   {endcreator}
{endif}
```

## استخدام Tempo في قوالب إشعارات الموافقة

### 1. عرض الأسطر المتعلقة بالموافقة

لإعلام المستخدمين بالأسطر المحددة المتأثرة بقاعدة موافقة (مثل الأسعار الأقل من الحد)، استخدم حلقة `loop` على أسطر قاعدة الموافقة:

```tempo
The lines that are below the default sales price:
{loop($map.approvalRuleLines)}
  {link($map.approvalRuleLines.item.item)} - {$map.approvalRuleLines.price.unitPrice}
{endloop}
```

سيُدرج هذا كل سطر مع رابط للصنف ويعرض سعر الوحدة.

---

### 2. إضافة روابط إجراءات الموافقة

لتضمين أزرار الإجراءات في قوالب البريد الإلكتروني أو SMS لمسارات الموافقة، استخدم العناصر النائبة التالية:

```tempo
{approvelink}
{rejectlink}
{returnlink}
{escalatelink}
{escalatetodirectsupervisorlink}
```

::: tip

* تُستخدم روابط الإجراءات هذه بشكل رئيسي في **قوالب البريد الإلكتروني أو SMS** المحدَّدة ضمن **قاعدة موافقة**.
* من الشائع تضمين عدة روابط إجراءات معًا في رسالة (مثل: موافقة، رفض، إرجاع).
* `{escalatelink}` يصعّد إلى **المدير الأعلي** للمعتمِد، بينما `{escalatetodirectsupervisorlink}` يصعّد إلى **المشرف المباشر** له — أدرج المسار الذي تعتمده سياسة الموافقة لديك أو كليهما.
:::

#### الخصائص الاختيارية

يقبل كل رابط من هذه الروابط الخصائص الاختيارية التالية داخل الأقواس:

| الخاصية | الوصف |
|---------|-------|
| `reason` | معرّف السبب أو كوده المرفق بالقرار (مثل سبب الرفض أو الإرجاع). مرّر إما معرّف السبب أو كوده: `reason=reasonIdOrCode`. |
| `plain` | عندما يكون `true`، يُخرج **عنوان URL للإجراء فقط** بدلًا من وسم الرابط الافتراضي `<a href='...'>...</a>`. يتيح لك هذا تغليف الرابط في ترميزك الخاص — مثل زر ملون. القيمة الافتراضية `false`. |

**مثال — إرفاق سبب وعرض رابط عادي (غير مغلّف):**

```tempo
{approvelink(reason=reasoncode, plain=true)}
```

**مثال — بناء زر ملون مخصص حول رابط رفض عادي:**

```tempo
<a href='{rejectlink(reason=LATE_SUBMISSION, plain=true)}'
   style='background:#e53935;color:#fff;padding:8px 16px;border-radius:4px;text-decoration:none'>
  Reject
</a>
```

::: tip
مع `plain=true` لا يُصدَر نص القرار (إذ لا يوجد رابط لوضع العنوان فيه)، لذا أنت المسؤول عن توفير نص الزر/الشريحة المرئي.
:::

## إنشاء جداول في Tempo

تتيح Tempo تنسيق البيانات الجدولية باستخدام كتل صياغة خاصة. هذا مفيد لتقديم بيانات منظمة كأسطر المستند والإجماليات المجمَّعة أو الملخصات بتنسيق أنيق.

---

### 1. هيكل الجدول الأساسي

لإنشاء جدول، غلّف محتواك بين وسمَي `{opentable}` و`{closetable}`.

#### **مثال – جدول تفاصيل فاتورة المبيعات**

```tempo
{opentable}
  {row}{cell}#{cell}Item Code{cell}Item Name{cell}Quantity{cell}Net Value{endrow}
  {loop(details)}
    {row}
      {cell}{@rownumber}
      {cell}{#details.item.item.code}
      {cell}{#details.item.item.name2}
      {cell}{#details.quantity.quantity.primeQty.value}
      {cell}{#details.price.netValue}
    {endrow}
  {endloop}
{closetable}
```

::: tip
`{@rownumber}` يمثّل رقم السطر ويقابل رمز `#` في الرأس.
:::

---

### 2. الصفوف والخلايا

#### رسم الصفوف

استخدم `{row}` و`{endrow}` لتعريف صف جدول.

**مثال – صف رأس الجدول:**

```tempo
{row}{cell}#{cell}Item Code{cell}Item Name{cell}Quantity{cell}Net Value{endrow}
```

#### رسم الخلايا

استخدم `{cell}` لإنشاء خلايا الجدول. يمكنك اختياريًا إغلاق كل خلية بـ`{endcell}`.

**مثال:**

```tempo
{cell}Item Name{endcell}
```

::: tip
وسم `{endcell}` اختياري ويمكن حذفه للتبسيط.
:::

---

### 3. تجميع البيانات في الجداول

تدعم Tempo تجميع الصفوف مع رؤوس وتذييلات باستخدام الصياغة التالية:

#### رأس المجموعة

```tempo
{header(groupingField)}
  Header content here
{endheader}
```

#### تذييل المجموعة

```tempo
{footer(groupingField)}
  Footer content here
{endfooter}
```

#### **مثال – جدول مجمَّع حسب كود الصنف**

```tempo
{loop(details)}
  {header(details.item.item.code)}
    Item: {#details.item.item.code}
    {opentable}
      {row}{cell}Quantity{cell}Price{endrow}
  {endheader}

  {row}
    {cell}{#details.quantity.quantity.primeQty.value}
    {cell}{#details.price.unitPrice}
  {endrow}

  {footer(details.item.item.code)}
    {closetable}
  {endfooter}
{endloop}
```

في هذا المثال:

* يُنشأ جدول جديد لكل `item.code` فريد
* يُفتح الجدول في الرأس ويُغلق في التذييل
* تُدرج صفوف الأصناف الفردية ضمن الحلقة

## الدوال المتاحة في Tempo

### الوصول إلى بيانات المستخدم الحالي

استخدم الصياغة التالية للحصول على خصائص المستخدم الحالي المسجّل دخوله:

```tempo
{$user.PROPERTY_NAME}
```

**مثال:**

```tempo
{$user.code}
```

---

## دوال التاريخ والوقت

### التنسيق العام للتاريخ

```tempo
{formatDate(dateExpression, formatExpression)}
```

**مثال:**

```tempo
{formatDate(valueDate, "yyyy-MM-dd")}
```

---

### بيانات وصف السجل

* تاريخ ووقت الإنشاء: `{$creationDate}`
* تاريخ الإنشاء فقط: `{$creationDate.$toDate}`
* التاريخ الحالي: `{$today}`
* التاريخ والوقت الحالي: `{$now}`

---

### التنقل بين التواريخ

* الشهر التالي: `{date.$nextMonth}`
* الشهر السابق: `{date.$previousMonth}`
* اليوم التالي: `{valueDate.$nextDay}`
* اليوم السابق: `{valueDate.$previousDay}`
* السنة التالية: `{valueDate.$nextYear}`
* السنة السابقة: `{valueDate.$previousYear}`
* بداية الشهر: `{valueDate.$monthStart}`
* نهاية الشهر: `{valueDate.$monthEnd}`

---

### استخراج أجزاء التاريخ

* اليوم: `{valueDate.day}`
* الشهر: `{valueDate.month}`
* السنة: `{valueDate.year}`

---

### اسم اليوم

* بالعربية: `{valueDate.$arDayName}`
* بالإنجليزية: `{valueDate.$enDayName}`

---

### صيغ التاريخ الهجري والنصي

* التاريخ الهجري: `{valueDate.$asHijriString}`
* `DD-MM-YYYY`: `{valueDate.$toStringDD_MM_YYYY}`
* `DD/MM/YYYY`: `{valueDate.$toStringSlashDD_MM_YYYY}`
* `YYYY/MM/DD`: `{valueDate.$toStringSlashYYYY_MM_DD}`
* `YYYYMMDD`: `{valueDate.$toStringYYYYMMDD}`

---

### وقت إنشاء السجل

* الوقت فقط: `{$creationDate.$toTime.$toStringNormal}`

::: tip
`$toStringNormal` يحوّل الوقت إلى صيغة قابلة للقراءة مثل `12:50:10`
:::

---

### دوال حقل الوقت (وضع السجل)

::: tip
افترض أن الحقل يسمى `time`
:::

* الساعة: `{time.$hours}`
* الدقيقة: `{time.$minutesOfHour}`
* الثانية: `{time.$secondsOfMinute}`
* الميلي ثانية: `{time.$millisOfSecond}`

---

### دوال حقل الوقت (وضع الاستعلام)

لتنسيق حقل وقت من استعلام:

```tempo
{time(timeField)}
```

**مثال:**

```tempo
{time(fromTime)}
```

أو استخدم:

```tempo
{fromTime.$toStringNormal}
```

لإجمالي الساعات المخزَّنة كعدد عشري:

```tempo
{decimalToTime(decimalField)}
```

---

## أدوات المصفوفات والنصوص

### الوصول إلى عناصر المصفوفة

```tempo
{details.$get(index)}
```

::: tip
الفهرس يبدأ من صفر. للحصول على الصف الأول في `details`، استخدم `{details.$get(0)}`
:::

---

### أدوات النصوص

* إزالة جميع المسافات البيضاء — بما فيها بين الكلمات (يدعم Unicode):

```tempo
{description1.$removeAllSpaces}
```

* تسوية المسافات — قص الحواف وطي المسافات الداخلية المتعددة إلى مسافة واحدة:

```tempo
{name1.$normalizeSpace}
```

* تسوية النص العربي (توحيد الحروف المتشابهة):

```tempo
{description1.$normalizeAr}
```

::: tip
المجموعة الكاملة من مساعدات المسافات البيضاء (`$strip`، `$stripLeading`، `$stripTrailing`، `$normalizeSpace`، `$removeAllSpaces`) موثَّقة تحت [Trimming and Replacements](#lqS-wlstbdl).
:::

**مثال:**

```
منى ذهبت إلى المدرسة مع فؤاد
```

يصبح:

```
مني ذهبت الي المدرسه مع فواد
```
### الترجمات في Tempo

#### ترجمة حقول التعداد (Enumeration Fields)

* الترجمة العربية:

```tempo
{#orderStatus.$arabic}
```

* الترجمة الإنجليزية:

```tempo
{#orderStatus.$english}
```

* الترجمة التلقائية استنادًا إلى إعدادات اللغة:

```tempo
{translate(orderStatus)}
```

* إجبار الترجمة العربية:

```tempo
{translateAr(orderStatus)}
```

* إجبار الترجمة الإنجليزية:

```tempo
{translateEn(orderStatus)}
```

**مثال:**

```tempo
{translate(orderStatus)}
```

يعرض هذا قيمة `orderStatus` بلغة المستخدم الحالي.

::: tip
يمكنك أيضًا استخدام `{orderStatus.$english}` أو `{orderStatus.$arabic}` مباشرةً.
:::

---

#### مفاتيح العلامة التجارية: اسم التطبيق وعنوانه

يتيح لك مفتاحان خاصان الإشارة إلى **العلامة التجارية** للتثبيت الحالي بدلًا من ترجمة حقل. تعتمد القيم الفعلية على الترخيص — يُصيَّر نفس القالب بشكل مختلف على تثبيت Nama ERP أو Capital Solutions ERP أو Exceed ERP وما إلى ذلك.

* **اسم التطبيق** — اسم المنتج ذو العلامة التجارية:

```tempo
{translate("applicationName")}
```

يُصيَّر كـ `Nama ERP 7` (و«نما 7» في الواجهة العربية) أو `Capital Solutions ERP` أو `Exceed ERP` وما إلى ذلك، وفقًا لعلامة الترخيص الحالية.

* **عنوان URL للتطبيق** — عنوان الموقع الإلكتروني ذو العلامة التجارية:

```tempo
{translate("appUrl")}
```

يُصيَّر العنوان كاملًا، مثل `https://www.namasoft.com` أو `https://www.exceed-erp.com`، وفقًا لعلامة الترخيص الحالية.

**مثال:**

```tempo
Thank you for using {translate("applicationName")}.
For more information, visit {translate("appUrl")}.
```

::: tip
استخدم هذين المفتاحين في رسائل البريد الإلكتروني والإشعارات والقوالب التي قد تعمل على تثبيتات ذات علامات تجارية مختلفة، حتى تحمل الرسائل دائمًا اسم المنتج الصحيح والموقع الإلكتروني دون ترميزهما بشكل ثابت.
:::

---

### الدوال المتعلقة بالأرقام في Tempo

#### تحويل النص إلى رقم (إن أمكن)

* التحويل إلى عدد صحيح:

```tempo
{#description1.$tryToInt}
```

* التحويل إلى عدد عشري:

```tempo
{#description1.$tryToDecimal}
```

---

### تنسيق التواريخ والأرقام

استخدم دالة `$format` على التواريخ أو الأرقام مع النمط المطلوب:

```
{creationDate.$format."yyyy-MM-dd HH:mm:ss"}
{money.total.$format."###,###.00"}
```
## جمل الشرط (Conditionals) في Tempo

توفّر Tempo منطقًا شرطيًا مرنًا باستخدام `{if}` و`{ifnot}` والصياغات ذات الصلة للتحكم في وقت عرض المحتوى.

---

### الشروط الأساسية

* **إذا لم يكن الحقل فارغًا**:

```tempo
{if(code)}Content shown if `code` is not empty{endif}
```

* **إذا لم يكن الرقم صفرًا**. يُختبر الجزء الصحيح من الرقم فقط، فالقيمة `0.75` تُعد صفرًا:

```tempo
{if(money.remaining)}Remaining is {#money.remaining}{endif}
```

* **إذا كانت القيمة المنطقية true**:

```tempo
{if(commitedBefore)}Record is committed before{endif}
```

* **شرط منفي** (إذا كان الحقل فارغًا أو false):

```tempo
{ifnot(code)}Code is missing{endif}
{if!(code)}Code is missing{endif}
```

---

### مرجع الصياغة الكامل

| الصياغة | الوصف |
| ------- | ----- |
| `{if(value)}` | يُصيَّر إذا كانت `value` غير فارغة |
| `{if!(value)}`، `{ifnot(value)}` | يُصيَّر إذا كانت `value` فارغة |
| `{if=(a,b)}`، `{ifequal(a,b)}` | يُصيَّر إذا كان `a == b` |
| `{if!=(a,b)}`، `{ifnotequal(a,b)}` | يُصيَّر إذا كان `a != b` |
| `{if<(a,b)}`، `{ifless(a,b)}` | يُصيَّر إذا كان `a < b` |
| `{if<=(a,b)}`، `{iflessoreq(a,b)}` | يُصيَّر إذا كان `a <= b` |
| `{if>(a,b)}`، `{ifgreater(a,b)}` | يُصيَّر إذا كان `a > b` |
| `{if>=(a,b)}`، `{ifgreateroreq(a,b)}` | يُصيَّر إذا كان `a >= b` |

---

### الشروط الخاصة بالأرقام

الشروط ذات القيمتين في الجدول السابق تقارن القيمتين **كنص**، فالشرط `{if<(n1,5)}` يتحقق حين تكون قيمة `n1` هي `10`، لأن النص `10` يسبق النص `5` في الترتيب. لمقارنة الأرقام استخدم صيغ `ifnumber` التالية.

| الصياغة | الوصف |
| ------- | ----- |
| `{ifnumber(n)}` | نفس اختبار `{if(n)}` |
| `{ifnumber!(n)}`، `{ifnumbernot(n)}` | نفس اختبار `{ifnot(n)}` |
| `{ifnumber=(a,b)}`، `{ifnumberequal(a,b)}` | يُصيَّر إذا تساوت الأرقام |
| `{ifnumber!=(a,b)}`، `{ifnumbernotequal(a,b)}` | يُصيَّر إذا اختلفت الأرقام |
| `{ifnumber<(a,b)}`، `{ifnumberless(a,b)}` | يُصيَّر إذا كان `a < b` |
| `{ifnumber<=(a,b)}`، `{ifnumberlessoreq(a,b)}` | يُصيَّر إذا كان `a <= b` |
| `{ifnumber>(a,b)}`، `{ifnumbergreater(a,b)}` | يُصيَّر إذا كان `a > b` |
| `{ifnumber>=(a,b)}`، `{ifnumbergreateroreq(a,b)}` | يُصيَّر إذا كان `a >= b` |

---

### استخدام else و else if

يمكنك ربط شروط متعددة باستخدام `else if=` أو `elseif=` أو `else`.

```tempo
{if=(code,"a")}Case A
{else if=(code,"b")}Case B
{else ifnumber<(n1,5)}Case C
{else}No match found
{endif}
```

::: tip

* يجب أن يأتي `else` أخيرًا.
* `endelse` اختياري وغير موصى به.
* يمكنك إضافة `else` قبل `if` و`ifnot` وقبل كل شرط ذي قيمتين (`if=` و`if!=` و`if<` و`if<=` و`if>` و`if>=` وصيغ `ifnumber` منها).
:::

يتيح هذا الهيكل تحكمًا كاملًا في عرض المحتوى الشرطي ضمن قوالب Tempo.

## التفقيط (Tafqeet) في Tempo

تُحوّل دالة `tafqeet` القيم الرقمية إلى كلمات، باستخدام تنسيق العملة المحدَّد في الإعداد العام.

### الصياغة

```tempo
{tafqeet("Number", "CurrencyCode")}
```

---

### الأمثلة

#### مثال 1: قيم ثابتة

```tempo
{tafqeet("500", "EGP")}
```

* على الواجهة الإنجليزية → `five hundred Egyptian Pounds`
* على الواجهة العربية → `خمسمائة جنيه مصري`

#### مثال 2: استخدام قيم الحقول

```tempo
{tafqeet(money.netValue, money.currency.code)}
```

يُحوّل هذا قيمة `money.netValue` باستخدام كود العملة المحدَّد في الكائن `money`.

---

### ملاحظات

::: tip
إذا كان الإعداد العام يُعرّف:

* `code = جم`
* `altCode = EGP`

وتريد التحويل بالإنجليزية بصرف النظر عن لغة الواجهة، استخدم:

```tempo
{tafqeet(money.netValue, money.currency.altCode)}
```

:::

---

### إجبار اللغة باستخدام tafqeetAr أو tafqeetEn

* التصيير دائمًا **بالعربية**:

```tempo
{tafqeetAr(money.netValue, money.currency.code)}
```

* التصيير دائمًا **بالإنجليزية**:

```tempo
{tafqeetEn(money.netValue, money.currency.code)}
```
## تنفيذ مسارات الكيان عبر روابط Tempo

لتشغيل مسار كيان من قالب Tempo (مثلًا في بريد إلكتروني)، استخدم الصياغة التالية:

```tempo
{flow(record, flowCode="EntityFlowCode")}
```

**مثال:**

```tempo
{flow(employee, flowCode="CreateJobOffer")}
```

يُنفّذ هذا مسار الكيان `CreateJobOffer` لسجل `employee` الحالي.

---

## الدوال المتعلقة بالبريد الإلكتروني

### 1. تعيين موضوع البريد الإلكتروني

#### الأسلوب الأول: استخدام `subject:` في بداية السطر الأول

```tempo
subject:The employee {name2} was updated by {$user.name2}
```

> يجب وضعه في بداية نص البريد الإلكتروني تمامًا.

#### الأسلوب الثاني: استخدام كتلة `{subject}`

```tempo
{subject}The employee {name2} was updated by {$user.name2}{endsubject}
```

---

### 2. إضافة المرفقات

استخدم وسمًا أو أكثر من `emailattachment`، وكل وسم يذكر حقل مرفق:

```tempo
{emailattachment(attachmentField)}
```

**مثال:**

```tempo
subject:Attachments of employee {code} - {name1}
Dear Sir,  
Please note that the employee {name1} was changed. The email contains all files attached to the employee.  
{emailattachment(attachment)}{emailattachment(attachment1)}{emailattachment(attachment2)}{emailattachment(attachment3)}{emailattachment(attachment4)}{emailattachment(attachment5)}{emailattachment(mainFile)}
```

::: tip 

* يُفضّل وضع جمل المرفقات في نهاية الرسالة.
* تجنب ترك سطور فارغة أو مسافات بينها لتفادي ظهورها غير المرغوب فيه في البريد.
* المرفقات الفارغة يتم تجاهلها تلقائيًا.

:::

---

### 3. منع الإرفاق التلقائي للصور

لرسائل HTML التي لا ينبغي أن ترفق الصور تلقائيًا، أضف:

```html
<donothandleimages/>
```

---

### 4. إنشاء الرسائل وإرسالها

#### كتلة نص الرسالة

```tempo
{openmsg}
Message content here
{closemsg}
```

#### تعريف عنوان المستلم

```tempo
{sendto}email-or-phone{endsendto}
```

**أمثلة:**

* الإرسال إلى بريد العميل الإلكتروني:

```tempo
{sendto}{#email}{endsendto}
```

* إرسال SMS إلى رقم هاتف:

```tempo
{sendto}{#phoneNumber}{endsendto}
```

::: tip
يُستخدم عادةً داخل كتل `{loop}` لإرسال رسائل فردية.
:::

---

#### رسالة SMS بقالب مسجل لدى المزود

بعض مزودي SMS لا يقبلون الرسالة إلا إذا كانت مسجلة لديهم كقالب. اكتب نص الرسالة كاملًا داخل `{smstemplate("name")}…{endsmstemplate}`، وحدد كل جزء متغير باستخدام `{smsvar("name")}…{endsmsvar}`:

```tempo
{smstemplate("invoicelink")}
شكرا لاختياركم
https://erp.example.com/r/{smsvar("link")}psi/{retrieverFileId}.{code}{endsmsvar}.pdf
إجمالي الكاش باك: {smsvar("cashback")}{customer.$availableRewardPoints.$round2}{endsmsvar} ريال
{endsmstemplate}
```

* يجب أن تطابق الأسماء اسم القالب وأسماء المتغيرات المسجلة لدى المزود. الاسم المكتوب بدون علامات تنصيص يُقرأ من حقل: `{smstemplate(description1)}`.
* يستقبل `taqnyat.sa` اسم القالب وقيم المتغيرات فقط. يصل إلى العميل النص المسجل لدى المزود، لذلك اجعل النص في نما مطابقًا له.
* يستقبل أي مزود SMS آخر النص كاملًا بدون الوسوم.
* تُحذف المسافات والأسطر الفارغة حول قيمة المتغير.
* تحتوي الرسالة على كتلة `{smstemplate}` واحدة، ولا يُكتب أي نص خارجها. داخل `{openmsg}` تكون لكل رسالة كتلتها، ويمكن أن يبقى `{sendto}` خارج الكتلة.

تفشل الرسالة بخطأ واضح ولا تُرسل إذا لم يُغلق أحد الوسوم، أو كان أحد الأسماء فارغًا، أو تكرر اسم متغير، أو وُجد نص خارج الكتلة.

---

### مثال: إرسال إشعارات بريد إلكتروني للعملاء ذوي الفواتير المتأخرة

**الخطوة 1: استعلام قالب البريد الإلكتروني**

```sql
select s.code invoiceCode, s.valueDate, c.code customerCode, c.name2 customerName, s.remaining, c.email
from SalesInvoice s
left join customer c on c.id = s.customer_Id
where remaining > 0 and valueDate between dateadd(month,-1,getdate()) and getdate()
order by customerCode
```

**الخطوة 2: محتوى قالب البريد الإلكتروني**

```tempo
{loop()}
  {header(customerCode)}

  {openmsg}
  {sendto}{#email}{endsendto}
  {subject}Late Invoices of customer {#customerName}{endsubject}

  Dear {#customerName}{enter}
  Please note that the following invoices are due:

  {opentable}
  {row}{cell}Invoice Code{cell}Invoice Date{cell}Remaining{endrow}
  {endheader}

  {row}{cell}{#invoiceCode}{cell}{#valueDate}{cell}{#remaining}{endrow}

  {footer(customerCode)}
  {closetable}
  {closemsg}
  {endfooter}
{endloop}
```
## دوال معالجة النصوص في Tempo

### القص والاستبدال

* **قص المسافات من البداية والنهاية** (مسافات ASCII فقط، أسلوب قديم):

```tempo
{description1.$trim}
```

* **تجريد المسافات البيضاء الأمامية والخلفية** (يدعم Unicode — يتعامل مع التبويبات ومسافات Unicode، أما المسافة غير المنقسمة NBSP فتبقى):

```tempo
{description1.$strip}
```

* **تجريد المسافات البيضاء الأمامية فقط:**

```tempo
{description1.$stripLeading}
```

* **تجريد المسافات البيضاء الخلفية فقط:**

```tempo
{description1.$stripTrailing}
```

* **تسوية المسافات** — يقص الحواف **ويطوي** أي سلسلة من المسافات الداخلية إلى مسافة واحدة (يدعم Unicode):

```tempo
{name1.$normalizeSpace}
```

**مثال:**

```
"  محمد   علي  "  →  "محمد علي"
"أحمد\t\tحسن"   →  "أحمد حسن"
```

::: tip اختيار أداة المسافات البيضاء المناسبة
- استخدم `$strip` عندما تريد فقط قص الحواف مع الإبقاء على التباعد الداخلي كما هو.
- استخدم `$normalizeSpace` عندما تريد أيضًا طي المسافات الداخلية المتعددة (شائع لتنظيف الأسماء المُدخَلة من المستخدم).
- استخدم `$removeAllSpaces` فقط عندما تريد إزالة **كل** مسافة بيضاء، بما فيها بين الكلمات — مناسب للأكواد لا للأسماء.
:::

* **تحويل الأرقام العربية إلى إنجليزية:**

```tempo
{mobile.$replaceArNumerals}
```

### حالة الأحرف

* **تحويل جميع الأحرف إلى أحرف كبيرة:**

```tempo
{chassisNumber.$toUpperCase}
```

**مثال:** `"abc123def"` تصبح `"ABC123DEF"`

* **تحويل جميع الأحرف إلى أحرف صغيرة:**

```tempo
{email.$toLowerCase}
```

::: tip
الأحرف العربية لا تمتلك حالة كبيرة/صغيرة، لذا تؤثر هذه الدوال على النصوص اللاتينية (وغيرها من الخطوط ذات الحالتين) فقط. تبقى الأرقام والرموز دون تغيير.
:::

---

### التحليل والتحويلات

* **تحليل نص JSON إلى map:**

```tempo
{text1.$parseJSONToMap}
```

* **تحويل نص مفصول بفواصل إلى قائمة:**

```tempo
{remarks.$parseCSVToList}
```

---

### دوال السلاسل الفرعية

* **استخراج أحرف من اليسار:**

```tempo
{left(string, length)}
```

**مثال:**

```tempo
{left(code, 3)} → "Nam" if code is "NamaSoft"
```

* **استخراج سلسلة فرعية بموضع البداية والطول.** يبدأ عدّ `start` من 0. اترك `length` لأخذ كل ما بعد البداية حتى النهاية:

```tempo
{substring(string, start, length)}
```

**مثال:**

```tempo
{substring("NamaSoft", 2, 3)} → "maS"
```

---

### الحشو (Padding) (قص أو إضافة مسافات)

* **حشو من اليسار** — تُضاف مسافات قبل النص حتى يصير طوله `length` حرفًا:

```tempo
{padleft(length)}YourTextHere{endpad}
```

* **حشو أو قص من اليمين** — تُضاف مسافات بعد النص حتى يصير طوله `length` حرفًا، والنص الأطول يُقص إلى أول `length` حرفًا منه:

```tempo
{padright(length)}YourTextHere{endpad}
```

**أمثلة:**

```tempo
{padleft(10)}123{endpad}     → "       123"
{padright(10)}123{endpad}    → "123       "
{padright(5)}123456789{endpad}→ "12345"
```

---

## دوال الحقول الرقمية

### التقريب إلى عدد ثابت من الخانات العشرية

* **التقريب إلى 0–5 خانات عشرية:**

```tempo
{n1.$round0}
{n1.$round1}
{n1.$round2}
{n1.$round3}
{n1.$round4}
{n1.$round5}
```

**أمثلة:**

```tempo
{n1.$round0} → 20 if n1 = 19.9  
{n1.$round2} → 10.33 remains 10.33
```

---

### التقريب الديناميكي

```tempo
{round(numberExpression, decimalPlacesExpression)}
```

**أمثلة:**

```tempo
{round(n1, "2")}
{round(money.value, money.currency.fractionalDecimalPlaces)}
```

---

### تنسيق الأرقام

```tempo
{formatNumber(numberExpression, formatExpression)}
```

**مثال:**

```tempo
{formatNumber(n1, "###,###.00")} → 1,234.50
```
## اختصار URL في Tempo

اختصار URL مفيد بشكل خاص لرسائل SMS حيث لا تكون الروابط الطويلة عملية.

* لاستخدام هذه الميزة، تحتاج إلى خادم [YOURLS](https://yourls.org) أو الاشتراك في خدمة الاختصار من Namasoft.
* تحتاج أيضًا إلى **توقيع** API من خادم YOURLS.

### الصياغة

```tempo
{shortenurl(server="https://your-shortener.com/", signature="SIGNATURE_HERE")}
  {link($this, plainLink=true)}
{endshortenurl}
```

**مثال باستخدام خدمة اختصار Namasoft:**

```tempo
{shortenurl(server="https://namasoft.com/s/", signature="SIGNATURE_HERE")}
  {link($this, plainLink=true)}
{endshortenurl}
```

---

## روابط التقارير الديناميكية في الإشعارات ولوحات المعلومات

يمكنك إضافة روابط ديناميكية للتقارير من الإشعارات أو لوحات المعلومات. هذا مفيد لإنشاء تقارير سياقية استنادًا إلى معاملات محددة.

### مثال الإشعار

```tempo
{reportlink(reportCode="1000", runType="launch", newwindow="true")}
  {paramname("entityType")}{paramvalue(ref1.entityType)}
  {paramname("document")}{paramvalue(ref1)}
{endreportlink}
```

### مثال لوحة المعلومات

```tempo
{reportlink(reportCode="1000", runType="launch", plainLink=true)}
  {paramname("entityType")}{paramvalue(entityType)}
  {paramname("document")}{paramvalue(id, entityType)}
{endreportlink}
```

---

### العقد المدعومة

* **المعامل بالاسم:**

```tempo
{paramname("paramName")}{paramvalue("paramValue")}
```

* **معاملات المرجع (مع حقول العرض الاختيارية):**

```tempo
{paramrefvalue(entityType=..., id=..., code=..., name1=..., name2=...)}
```

* **معاملات متعددة القيم:**

```tempo
{parammultivalue}{code} {name1}{endmutlivalue}
```

---

## روابط عرض القائمة المفلترة

يمكنك إنشاء روابط تشعبية تفتح عرض قائمة مفلترة لأي نوع كيان. هذا مفيد في الإشعارات والبريد الإلكتروني ولوحات المعلومات للسماح للمستخدمين بالنقر ورؤية قائمة مسجلات مرشَّحة مسبقًا.

### الصياغة الأساسية

```tempo
{listviewlink(title="View Invoices", newwindow="true")}
  {listentitytype("SalesInvoice")}
  {listcriteria}
    customer.code,Equal,{customer.code},AND;
    valueDate,GreaterThanOrEqual,{valueDate},AND;
  {endlistcriteria}
{endlistviewlink}
```

### عقد الخصائص المتاحة

| العقدة | الوصف |
|--------|-------|
| `{listentitytype("EntityType")}` | نوع الكيان المراد عرضه (مثل "SalesInvoice"، "Customer") |
| `{listviewname("ViewName")}` | اسم عرض القائمة المحدد للاستخدام |
| `{listmenucode("MenuCode")}` | كود القائمة لفتح عرض القائمة فيه |
| `{listorderby("fieldName")}` | الحقل المراد الترتيب به |
| `{listascending("true")}` | اتجاه الترتيب (true = تصاعدي، false = تنازلي) |
| `{listcurrentpage("1")}` | رقم الصفحة المراد عرضها |
| `{listpagesize("50")}` | عدد السجلات في الصفحة (-1 للكل) |
| `{listshowtree("true")}` | عرض كشجرة |
| `{listextracriteriaid("criteriaId")}` | معرّف تعريف معايير إضافية |

### كتلة المعايير

تحتوي كتلة `{listcriteria}...{endlistcriteria}` على شروط التصفية بتنسيق نصي. يمكنك داخل هذه الكتلة استخدام قيم الحقول الديناميكية بالأقواس المعقوفة:

```tempo
{listcriteria}
  fieldID,operator,{dynamicValue},AND;
  anotherField,Equal,"constantValue",AND;
{endlistcriteria}
```

**العوامل المتاحة:**
- `Equal`، `NotEqual`
- `GreaterThan`، `GreaterThanOrEqual`
- `LessThan`، `LessThanOrEqual`
- `StartsWith`، `NotStartsWith`
- `EndsWith`، `NotEndWith`
- `Contains`، `NotContain`
- `In`، `NotIn`

**موصلات المنطق:** `AND`، `OR`

### خيارات العقدة الرئيسية

تقبل عقدة `{listviewlink}` معاملات اختيارية:

| المعامل | الوصف |
|---------|-------|
| `title="..."` | نص الرابط المراد عرضه |
| `newwindow="true"` | الفتح في تبويب متصفح جديد |
| `plainlink="true"` | إخراج URL فقط دون وسم HTML للرابط |

### مثال كامل

ينشئ هذا المثال رابطًا في إشعار عميل يعرض جميع فواتير المبيعات غير المدفوعة لذلك العميل:

```tempo
Dear {name1},

You have unpaid invoices. Click below to view them:

{listviewlink(title="View Unpaid Invoices", newwindow="true")}
  {listentitytype("SalesInvoice")}
  {listviewname("UnpaidInvoices")}
  {listorderby("valueDate")}
  {listascending("false")}
  {listcriteria}
    customer.id,Equal,{id},AND;
    money.remaining,GreaterThan,0,AND;
  {endlistcriteria}
{endlistviewlink}
```

### مثال لوحة المعلومات برابط عادي

للوحات المعلومات التي تحتاج فقط إلى URL:

```tempo
{listviewlink(plainlink="true")}
  {listentitytype(entityType)}
  {listcriteria}
    branch.code,Equal,{branchCode},AND;
    status,Equal,Pending,AND;
  {endlistcriteria}
{endlistviewlink}
```

::: tip
يمكنك استخدام شاشة [تعريف المعايير](/ar/platform/automation-and-rules/criteria-definitions) (Criteria Definition) لبناء شروط التصفية بشكل مرئي، ثم النقر على **Convert to Text** للحصول على التنسيق النصي للاستخدام في قوالب Tempo.
:::

---

## إرسال استبيانات CRM

### 1. تضمين الاستبيان في البريد الإلكتروني

```tempo
Dear Sir,{enter}
We would love you to answer the following survey.{enter}
{$renderQuestionsForMailEmbedded}{enter}
Thanks and Best Regards
```

### 2. إرسال الاستبيان كرابط

```tempo
Dear Sir,{enter}
We would love you to answer a quick survey on the following <a href='{$questionsURL}'>URL</a>.{enter}
Thanks and Best Regards
```
## إرسال طلبات HTTP من Tempo

يمكنك إرسال طلبات HTTP من داخل Tempo باستخدام مسار الكيان `EASendHttpRequestByTempo`. هذا مفيد لدمج APIs خارجية (مثل WhatsApp وSMS وأنظمة ERP) مباشرةً من السجلات أو البيانات المتكررة كأسطر المستند.

---

### مثال 1: هيكل body بمعاملات مسمّاة

يرسل هذا المثال طلب POST لكل سطر في `details`، مع تعريف أجزاء الـ body بشكل فردي:

```tempo
{loop(details)}
  {httprequest}
    {requesturl}https://namasoft.com/api/v3.0/item{endurl}
    {requestmethod}POST{endmethod}
    {contenttype}application/json{endcontenttype}
    {charset}utf8{endcharset}

    {headername}api-key{endheadername}
    {headervalue}xxHjjk889523{endheadervalue}

    {paramname}company_name{endparamname}
    {paramvalue}{legalEntity.name2}{endparamvalue}

    {bodypartname}user_whatsapp_number{endbodypartname}
    {bodypartvalue}{details.ref1.$toReal.contactInfo.mobile}{endbodypartvalue}

    {bodypartname}ordernumber{endbodypartname}
    {bodypartvalue}{details.ref2.$toReal.code}{endbodypartvalue}

    {bodypart("complexObject")}
      {bodypartname}property1{endbodypartname}
      {bodypartvalue}abc{endbodypartvalue}
      {bodypartname}property2{endbodypartname}
      {bodypartvalue}abcd{endbodypartvalue}
    {endbodypart}

    {requestdescription1}optional description that can be viewed in the list view{enddescription1}
    {requestdescription2}Add row number {@rownumber} to use as extra info{enddescription2}

    {requestrelatedtoid1}{id}{endrelatedtoid1}
    {requestrelatedtoid2}{customer.id}{endrelatedtoid2}
  {endrequest}
{endloop}
```

---

### مثال 2: نص JSON مخصص للـ body

يستخدم هذا الإصدار نص JSON مكتوبًا يدويًا في جسم الطلب:

```tempo
{loop(details)}
  {httprequest}
    {requesturl}https://namasoft.com/api/v3.0/item{endurl}
    {requestmethod}POST{endmethod}
    {contenttype}application/json{endcontenttype}
    {charset}utf8{endcharset}

    {headername}api-key{endheadername}
    {headervalue}xxHjjk889523{endheadervalue}

    {paramname}company_name{endparamname}
    {paramvalue}{legalEntity.name2}{endparamvalue}

    {fullbody}
      \{
        "user_whatsapp_number":"{details.ref1.$toReal.contactInfo.mobile}",
        "ordernumber":"{details.ref2.$toReal.code}"
      \}
    {endbody}
  {endrequest}
{endloop}
```

---

يوضّح كلا المثالين إرسال طلب لكل صف في `details`، مع المرونة في تضمين الرؤوس والمعاملات وحقول الـ body الفردية أو JSON مخصص كامل.


## المنشئون (Creators) في Tempo

في Tempo، يُستخدم **المنشئ (creator)** لإنشاء سجل كيان جديد وملئه (مثل فاتورة مبيعات أو عميل وما إلى ذلك) مباشرةً من القوالب.

::: tip المنشئ ليس خاصًّا بالتقارير
المنشئ عنصر من عناصر Tempo، لا خاصيّة من خواصّ التقارير. فبلوك `{creator(...)}` نفسه يعمل في أي موضع
يُقيَّم فيه قالب Tempo — ومن ذلك عمود **قالب الوصلة** في تعديل الشاشات، وهو ما يتيح لك وضع زر «أنشئ
سجلًّا مملوءًا مسبقًا» على الشاشة مباشرة دون المرور بتقرير أصلًا. راجع
[إضافة أزرار إلى الشاشة](/ar/platform/screen-modifier/screen-modifier-action-buttons).
:::

---

### صياغة المنشئ الأساسية

```tempo
{creator(entity="EntityName", menu="MenuName", title="Link Title", view="ViewName", newwindow="true")}
  ...field assignments...
{endcreator}
```

* `entity`: اسم الكيان المراد إنشاؤه.
* `menu` *(اختياري)*: اسم القائمة المستهدفة (إذا كانت مخصَّصة).
* `title` *(اختياري)*: العنوان المعروض في رابط المنشئ.
* `view` *(اختياري)*: اسم عرض الشاشة المخصص.
* `newwindow` *(اختياري)*: أضف `newwindow="true"` للفتح في تبويب جديد، واتركه للفتح في التبويب نفسه.

**مثال:**

```tempo
{creator(entity="SalesInvoice")}
{endcreator}
```

---

### تعيين قيم الحقول

استخدم `{f("FieldName")}` و`{v("Value")}` لتعيين قيمة.

**مثال:**

```tempo
{f("n1")}{v("10")}
```

---

### محتوى الحقل الديناميكي

استخدم `{creatorvalue}...{endvalue}` لتضمين نص ديناميكي أو محسوب.

**مثال:**

```tempo
{creator(entity="SalesInvoice")}
  {f("code")}{v("SA000001")}
  {f("remarks")}
    {creatorvalue}
      This document was created from {#entityType} - {#code} on date {#valueDate}
    {endvalue}
  {endcreator}
```

---

### تعيين قيم أسطر التفاصيل

يمكنك إدراج بيانات في صفوف محددة في جداول التفاصيل:

#### الأسلوب 1: برقم الصف

```tempo
{f("details.item.itemCode")}{v("ITEM005")}{r("2")}
```

#### الأسلوب 2: الإضافة إلى صف جديد عند الحاجة (`@@end`)

```tempo
{f("details.item.itemCode")}{v("ITEM005")}{r("@@end")}
```

#### الأسلوب 3: استخدام الصف الأخير دائمًا (`@@last`)

```tempo
{f("details.item.itemCode")}{v("ITEM005")}{r("@@last")}
```

#### الأسلوب 4: استخدام رقم الصف الحالي في الحلقة

```tempo
{f("details.item.itemCode")}{v(details.item.itemCode)}{r(@rownumber)}
```

**مثال مع حلقة:**

```tempo
{creator(entity="SalesInvoice")}
  {f("code")}{v("SA000001")}
  {loop(details)}
    {f("details.item.itemCode")}{v(details.item.itemCode)}{r(@rownumber)}
  {endloop}
{endcreator}
```

---

### مثال حالة استخدام: نسخ الأصناف غير الخدمية فقط

```tempo
{creator(entity="SalesInvoice")}
  {f("book")}{v("SIV1")}
  {f("term")}{v("CASH")}

  {loop(details)}
    {if!=(details.item.item.itemType, "Service")}
      {f("details.item.itemCode")}{v(details.item.itemCode)}{r("@@end")}
      {f("details.n1")}{v(details.n1)}{r("@@last")}
      {f("details.n2")}{v(details.n2)}{r("@@last")}
    {endif}
  {endloop}

{endcreator}
```

* `@@end` يضمن إضافة سطر جديد لكل صنف.
* `@@last` يضمن ملء الحقول المرتبطة في الصف الأخير الصحيح.

---

### استدعاء إجراءات GUI النظام من المنشئ

يمكنك استدعاء إجراءات الواجهة (مثل حفظ وطباعة وحذف):

```tempo
{callGUIAction("actionId")}
```

**قيم `actionId` المتاحة:**

```
save, saveAndContinue, duplicate, accept, approval, revise, unrevise,
print, listView, showHelpMsgs, treeView, newRecord, delete,
more, refresh, homePage, goToRecord
```

## أسعار المبيعات والمشتريات في Tempo

### الحصول على سعر بيع صنف

استخدم دالة `itemprice`:

```tempo
{itemprice(itemIdOrCode=expression)}
```

تُرجع هذه الدالة سعر بيع الصنف. المعامل `itemIdOrCode` فقط مطلوب. جميع المعاملات الأخرى اختيارية ويمكن ذكرها بأي ترتيب.

#### الصياغة الكاملة

```tempo
{itemprice(
  itemIdOrCode=...,
  customerIdOrCode=...,
  uomCodeOrId=...,
  qty=...,
  classificationIdOrCode=...,
  date=...,
  legalEntityIdOrCode=...,
  sectorIdOrCode=...,
  branchIdOrCode=...,
  analysisSetIdOrCode=...,
  departmentIdOrCode=...,
  revisionIdOrCode=...,
  colorCode=...,
  sizeCode=...,
  priceClassifier1IdOrCode=...,
  priceClassifier2IdOrCode=...,
  priceClassifier3IdOrCode=...,
  priceClassifier4IdOrCode=...,
  priceClassifier5IdOrCode=...,
  decimalPlaces=...,
  fieldToDisplay=...
)}
```

::: tip
يمكنك تمرير المعرّف أو الكود لأي معامل.
:::

#### الحقول المتاحة لـ fieldToDisplay
 
- unitPrice
- price
- netValue
- discount1.afterValue
- discount1.percentage
- discount1.value
- discount2.afterValue
- discount2.percentage
- discount2.value
- discount3.afterValue
- discount3.percentage
- discount3.value
- discount4.afterValue
- discount4.percentage
- discount4.value
- discount5.afterValue
- discount5.percentage
- discount5.value
- discount6.afterValue
- discount6.percentage
- discount6.value
- discount7.afterValue
- discount7.percentage
- discount7.value
- discount8.afterValue
- discount8.percentage
- discount8.value
- headerDicount.afterValue
- headerDicount.percentage
- headerDicount.value
- tax1.afterValue
- tax1.maxNormalPercent
- tax1.value
- tax2.afterValue
- tax2.maxNormalPercent
- tax2.value
- tax3.afterValue
- tax3.maxNormalPercent
- tax3.value
- tax4.afterValue
- tax4.maxNormalPercent
- tax4.value
 
#### أمثلة

```tempo
{loop(details)}
  Price of item {details.item.item.name} is {itemprice(itemIdOrCode=details.item.item.code)}
  Price for customer CST05: {itemprice(itemIdOrCode=details.item.item.code, customerIdOrCode="CST05")}
  Price for customer CST05 on 2020-01-01: {itemprice(itemIdOrCode=details.item.item.code, customerIdOrCode="CST05", date="20200101")}
{endloop}
```

---

### الحصول على سعر شراء صنف

استخدم دالة `itempurchaseprice`:

```tempo
{itempurchaseprice(itemIdOrCode=..., supplierIdOrCode=...)}
```

#### الصياغة الكاملة

```tempo
{itempurchaseprice(
  itemIdOrCode=...,
  supplierIdOrCode=...,
  uomCodeOrId=...,
  qty=...,
  classificationIdOrCode=...,
  date=...,
  legalEntityIdOrCode=...,
  sectorIdOrCode=...,
  branchIdOrCode=...,
  analysisSetIdOrCode=...,
  departmentIdOrCode=...,
  revisionIdOrCode=...,
  colorCode=...,
  sizeCode=...,
  priceClassifier1IdOrCode=...,
  priceClassifier2IdOrCode=...,
  priceClassifier3IdOrCode=...,
  priceClassifier4IdOrCode=...,
  priceClassifier5IdOrCode=...,
  decimalPlaces=...,
  fieldToDisplay=...
)}
```

---

## الحقول المساعدة للقوالب والإشعارات ومسارات الكيان

### سجل التدقيق (تاريخ التغييرات)

كل كيان في نما يمتلك حقول سجل تدقيق مدمجة تُظهر ما تغيّر في السجل. تفيد هذه الحقول بشكل خاص في الإشعارات والبريد الإلكتروني ومسارات الموافقة.

#### حقول سجل التدقيق المتاحة

* `{$changesAsHtmlAr}` - التغييرات بتنسيق HTML (عربي)
* `{$changesAsHtmlEn}` - التغييرات بتنسيق HTML (إنجليزي)
* `{$changesAsTextAr}` - التغييرات بتنسيق نصي عادي (عربي)
* `{$changesAsTextEn}` - التغييرات بتنسيق نصي عادي (إنجليزي)

::: tip فهم التغييرات
تُظهر هذه الحقول الفروق بين الإصدار الحالي والإصدار السابق من السجل. وتعرض:
- الحقول الرئيسية المعدَّلة (القيمة القديمة ← القيمة الجديدة)
- أسطر التفاصيل المضافة
- أسطر التفاصيل المحذوفة
- حقول أسطر التفاصيل المعدَّلة
:::

الزوج العربي يكتب كل العناوين بالعربية، والإنجليزي بالإنجليزية. وحقل المرجع يظهر بكوده واسمه، مثل `ED00005 - إدارة المبيعات`. أما زوج HTML فجدول منسَّق جاهز تضعه في متن البريد كما هو. وعند إضافة سجل جديد لا يوجد ما يُقارَن به، فتظهر العبارة «لا توجد تغييرات».

#### القيم القديمة: `{oldData.…}`

تسرد حقول `changesAs…` **كل** حقل تغيّر، بعناوين النظام نفسه. فإن أراد العميل بريدًا قصيرًا بصياغته هو، فيه الحقول التي تهمه فقط، فاستعمل `oldData`. أثناء حفظ السجل يحمل `{oldData.<field>}` القيمة التي كانت في الحقل **قبل** هذا التعديل، ويحمل `{<field>}` القيمة الجديدة. ويعمل مع حقول المرجع أيضًا، فيكون `{oldData.jobPosition.name1}` اسم الموقع الوظيفي القديم.

ضع كل حقل داخل كتلة `{ifnotequal}` حتى لا يظهر إلا إذا تغيّر فعلًا. هذا بريد للموظف لا يذكر إلا الموقع الوظيفي وإدارة الموظف:

```tempo
<table border="1" cellpadding="6" style="border-collapse:collapse" dir="rtl">
<tr><th>الحقل</th><th>القيمة القديمة</th><th>القيمة الجديدة</th></tr>
{ifnotequal(oldData.jobPosition.code,jobPosition.code)}<tr><td>الموقع الوظيفي</td><td>{oldData.jobPosition.name1}</td><td>{jobPosition.name1}</td></tr>{endif}
{ifnotequal(oldData.employeeDepartment.code,employeeDepartment.code)}<tr><td>إدارة موظف</td><td>{oldData.employeeDepartment.name1}</td><td>{employeeDepartment.name1}</td></tr>{endif}
</table>
```

قارِن حقول المرجع بـ`.code` (أو `.id`)، واعرض `.name1` (العربي) أو `.name2` (الإنجليزي). وفي تعريف التنبيه اذكر الحقول نفسها في **عندما تتغير الحقول الاتية** (Critical Fields)، حتى لا يُرسَل البريد إلا إذا تغيّر أحدها. وإلا فتعديلُ حقلٍ آخر يرسل جدولًا بلا صفوف.

::: warning لا توجد oldData إلا أثناء تعديل سجل موجود
عند الإضافة لا توجد نسخة سابقة، فيكون كل `{oldData.…}` فارغًا؛ فاستعمله في التنبيهات التي تعمل عند التعديل. الملفات الرئيسية والمستندات تحمله دائمًا؛ أما أغلب أنواع السجلات الأخرى فلا، وفيها يبقى `{oldData.…}` وحقول `changesAs…` فارغة. ويعمل `oldData` نفسه في استعلامات التحقق أيضًا — انظر [التحقق بالمعايير](/ar/platform/governance/criteria-based-validation).
ولآخر نسخة محفوظة من سجل لم يُعتمد بعد (مسودة، أو مستند في دورة الموافقة) استعمل `{beforeChangeData.…}` — انظر قسم «المقارنة بآخر نسخة محفوظة» في [التحقق بالمعايير](/ar/platform/governance/criteria-based-validation).
:::
---

### المناقشات

* `discussions`: جميع المناقشات المرتبطة
* `firstDiscussion`: المناقشة الأولى
* `lastDiscussion`: أحدث مناقشة
* `preLastDiscussion`: ما قبل الأخيرة

**مثال:**

```tempo
The last added discussion was {lastDiscussion.discussion} at {lastDiscussion.onTime} by {link(lastDiscussion.user)}.
Ref1 code: {lastDiscussion.ref1.code}
```

---

### متغيرات الإشعارات والنظام

* `$notificationTarget`: الموظف/المستخدم المستقبِل للإشعار
* `$notifier`: تعريف الإشعار الذي شغَّل الرسالة
* `$currentUsers`: جميع المستخدمين المسجَّلين حاليًا
* `$user`، `$currentUser`: المستخدم الحالي
* `$loginLegalEntity`، `$loginLegalEntityId`
* `$loginBranch`، `$loginBranchId`
* `$loginSector`، `$loginSectorId`
* `$loginDepartment`، `$loginDepartmentId`
* `$loginAnalysisSet`، `$loginAnalysisSetId`

---

### حقول خاصة بالموافقة

* `currentApprovalCase`: سياق الموافقة الحالي
* `currentApprovalCase.lastStep.comment`
* `currentApprovalCase.lastStep.actualResponsible`
* `currentApprovalCase.lastStep.decision`
* `currentApprovalCase.lastStep.approvalDate`
* `currentApprovalCase.lastStep.escalatedFrom`
* `currentApprovalCase.lastStep.approvalReason`
* `currentApprovalCase.lastStepDefinition.notificationRemark`

راجع [Approval Case Entity](https://www.namasoft.com/dm/#entity:entity/ApprovalCase&) لمزيد من المعلومات.

---

### أدوات مساعدة أخرى

* `retrieverFileId`: استخدمه لإنشاء روابط تنزيل ملفات يمكن للعملاء الوصول إليها

**مثال URL صورة للموظف:**

```tempo
http://localhost:8080/erp/file.download?entityType=Employee&recordId={empId}
```
