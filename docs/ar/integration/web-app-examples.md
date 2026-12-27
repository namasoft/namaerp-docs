---
title: "أمثلة تطبيقات الويب"
description: "ستة تطبيقات ويب كاملة لنظام نما، جُرّبت على خادم حقيقي قبل نشرها: لوحة مبيعات، وطلبات إجازة، وطلب بالهاتف، وتأكيد تسليم بتوقيع، وبيع على الكاونتر، وتصدير فواتير، لكل منها صفحاته ونقاط نهايته في SQL و Groovy."
entities: [WebApp]
---

# أمثلة تطبيقات الويب

ستة تطبيقات ويب كاملة، كل واحد منها صغير يُقرأ في دقائق، ومكتوب بالطريقة التي يتوقعها نما. انسخ أقربها إلى ما تحتاج إليه في مستودعك الخاص (فنما لا يحتفظ بإصدارات للتطبيق) وغيّره. كل الملفات تحت [`/webapp-examples/`](#lmlft)، وقد شُغّل كل منها على خادم نما، بالعربية والإنجليزية، قبل نشره.

::: warning تتطلب إصدار 202612202115 فأحدث
تحتاج كل التطبيقات في هذه الصفحة إلى خادم على إصدار 202612202115 فأحدث.
:::

طريقة عمل الأجزاء مشروحة في [الواجهات المخصصة: عناصر HTML وتطبيقات الويب](/ar/integration/custom-front-ends-web-apps) (جهة الصفحة) و [واجهة خادم نما لـ Groovy](/ar/integration/nama-server-api-for-groovy) (جهة الخادم). وهذه الصفحة تعرضها معًا.

## أي أداة لأي عمل

| يجب على التطبيق أن | استخدم | لا تستخدم |
|---|---|---|
| يعرض أرقامًا أو قائمة من سجلات كثيرة | [نقطة نهاية SQL](/ar/integration/custom-front-ends-web-apps#nqT-nhy-SQL) (`server/x.sql`) | `nama.records.list` على آلاف السجلات، أو حلقة من `nama.find` |
| يعرض سجلًا واحدًا، أو قائمة قصيرة، بمراجعه | [`nama.records`](/ar/integration/custom-front-ends-web-apps#namarecords) | ربط SQL ينسخ منطق نما |
| يدع المستخدم يملأ مستندًا كما تفعل الشاشة: الأسعار والعروض والضرائب ومنطق حقول الشاشة | [`nama.editor`](/ar/integration/custom-front-ends-web-apps#namaeditor) | حساب المجاميع في الصفحة |
| يحفظ شيئًا يجب ألا يستطيع المستخدم تغييره: موظفه هو، وسعر الخادم، وعدة سجلات معًا | [نقطة نهاية Groovy](/ar/integration/custom-front-ends-web-apps#nqT-nhy-Groovy) مع [`nama`](/ar/integration/nama-server-api-for-groovy) | `nama.records.save` من الصفحة، فقيمها يستطيع المستخدم تغييرها في المتصفح |
| يعرض سعرًا والمستخدم يكتب | [`nama.lookups.itemPrices`](/ar/integration/custom-front-ends-web-apps#namalookupsitemPrice) | نقطة نهاية لكل ضغطة مفتاح |
| يستدعي خدمة شركة أخرى بمفتاح | نقطة نهاية Groovy؛ والمفتاح في خيار Java في الخادم | المفتاح في الصفحة أو في ملف من ملفات التطبيق |
| يرسل بريدًا إلكترونيًا أو إشعارًا | `nama.email` و `nama.notify` في نقطة نهاية Groovy | |

**من يحق له ماذا هو عمل نقطة النهاية.** نقطة نهاية SQL تقرأ الجداول كما هي، ونقطة نهاية Groovy [لا تقيّدها صلاحيات المستخدم](/ar/integration/nama-server-api-for-groovy). والمثالان اللذان يغيّران البيانات يفحصان أن السجل يخص المستخدم (`{loginEmployeeId}` في SQL، و `nama.employee` في Groovy)، ولا يأخذان الموظف من الصفحة أبدًا.

## التطبيقات الستة

| التطبيق | ما يعرضه | ما يستخدمه |
|---|---|---|
| [لوحة المبيعات](#lwH-lmbyaat) | المبيعات لكل فرع، ثم فواتير الفرع الذي يضغط عليه المستخدم | نقطتا نهاية SQL، والفروع المتاحة لمستخدم الدخول |
| [طلبات إجازاتي](#Tlbt-jzty) | الموظف يطلب إجازة، مسودةً أو للموافقة، ويحذف المسودة | SQL مع `{loginEmployeeId}`، و `nama.create`، و `nama.save` مع الموافقات، وسؤال 409 |
| [طلب بالهاتف](#Tlb-blhtf) | أمر بيع يُؤخذ بالهاتف، لعميل معروف أو جديد | معاملة واحدة لسجلين، و `nama.price`، و `nama.newLine` |
| [تأكيد التسليم](#tkyd-ltslym) | السائق يؤكد الكميات المسلَّمة بتوقيع العميل | `nama.edit`، ومرفق من `nama.file`، و `nama.notify` |
| [البيع على الكاونتر](#lbyaa-aal-lkwntr) | مسح الأصناف، ورؤية السعر، والدفع، والطباعة | `nama.lookups.itemPrices`، و `nama.editor`، و `nama.print` |
| [تصدير الفواتير](#tSdyr-lfwtyr) | فواتير فترة ملفَّ CSV: تنزيله، أو إرساله بالبريد، أو إرساله إلى خدمة أخرى | نقطة نهاية Groovy واحدة، و `nama.email`، و Jackson، و `HttpClient` |

كل تطبيق مجلد من ملفات عادية: `index.html` و `css/app.css` و `js/app.js` و `server/`. ولا تستخدم إطار عمل ولا خطوة بناء. وكل نصوص الصفحة في `TEXTS` أعلى ملف `app.js` الخاص بها، بالإنجليزية والعربية، والصفحة تأخذ لغة المستخدم واتجاهها من `nama.baseLang` و `nama.dir`.

### قبل أن تستخدم واحدًا منها

غيّر هذه إلى أكوادك أنت؛ فالأمثلة تستخدم أكواد قاعدة البيانات التي جُرّبت عليها:

| التطبيق | الأكواد |
|---|---|
| طلبات إجازاتي | دفتر طلب الإجازة وتوجيهه: `LVD` (`request.groovy`) |
| طلب بالهاتف | دفتر أمر البيع وتوجيهه: `SOR`؛ والمجموعة التي ترقّم العملاء الجدد: `CUS` (`place.groovy`) |
| البيع على الكاونتر | الدفتر `SINV` والتوجيه `CSI` لفاتورة المبيعات، والعميل النقدي `CASH`، وطريقة الدفع `CASH` (`app.js`) |
| تأكيد التسليم | الحقل `date1` في مستند التسليم يحمل يوم التأكيد؛ استخدم حقلًا غير مستخدم في نظامك |
| تصدير الفواتير | عنوان الخدمة الخارجية (`invoices.groovy`) وخيار Java المسمى `accountant.key` |

ثم انشر المجلد كما في [النشر](/ar/integration/custom-front-ends-web-apps#lnshr)، وأضف وصلة في القائمة لفتحه.

## لوحة المبيعات

`by-branch.sql` يجمع فواتير الفترة لكل فرع؛ والضغط على فرع يستدعي `invoices.sql` بكوده. وكلاهما يصفّي بالشركة وبالفرع بالشرط `({branchNotUsedInSecurity} = 1 or {xIN,i.branch_id,accessibleBranchIds})`، فيرى المستخدم الفواتير نفسها التي تعرضها له قائمة نما.

<<< @/public/webapp-examples/sales-board/server/by-branch.sql{sql}

<<< @/public/webapp-examples/sales-board/server/invoices.sql{sql}

`{x=,b.code,branchCode}` يُسقط الشرط إذا لم ترسل الصفحة `branchCode`. وفي الصفحة:

<<< @/public/webapp-examples/sales-board/js/app.js{js}

## طلبات إجازاتي

القائمة تأتي من SQL مع `{loginEmployeeId}`، ويملؤه الخادم: فلا تستطيع الصفحة طلب إجازات غيره. والطلب تحفظه نقطة نهاية Groovy تأخذ الموظف من الدخول، لا من الصفحة.

<<< @/public/webapp-examples/my-leaves/server/mine.sql{sql}

<<< @/public/webapp-examples/my-leaves/server/request.groovy{groovy}

- إذا كان [تعريف موافقة](/ar/platform/approvals/approvals-system) يشمل طلبات الإجازة، بدأ `nama.save` الموافقة وأجاب بـ `waitingForApproval: true`؛ فتقول الصفحة «بانتظار الموافقة» بدلًا من «تم الحفظ».
- قاعدة التحقق التي تطرح سؤالًا تجيب بالرمز **409**. و `callWithConfirmation` في `app.js` يسأل المستخدم ويستدعي مرة أخرى مع `confirmed: true`، ويمرّرها `request.groovy` إلى `nama.save`.
- الحالة تظهر بتسميات نما نفسها من `nama.lookups.optionLabels('VacationDocument', 'documentFileStatus')`.

<<< @/public/webapp-examples/my-leaves/server/remove.groovy{groovy}

<<< @/public/webapp-examples/my-leaves/js/app.js{js}

## طلب بالهاتف

رقم جوال المتصل يجد العميل. وإذا لم يوجد، أنشأ الطلب العميل أيضًا، في الاستدعاء نفسه: فإذا رُفض الطلب لم يُحفظ العميل الجديد أيضًا.

<<< @/public/webapp-examples/phone-order/server/place.groovy{groovy}

- الصفحة تعرض الأسعار بـ `nama.lookups.itemPrices`، لكن نقطة النهاية تسعّر كل سطر من جديد بـ `nama.price`: فالسعر الذي ترسله الصفحة لا يُستخدم أبدًا.
- السطر الجديد لا يأخذ شيئًا من صنفه: نقطة النهاية تضبط الوحدة (`item.primaryUOM.baseUnit`) والسعر والخصومات، وتضيف السطر إلى `order.details` بنفسها.
- العميل الجديد ليس له كود: يأخذ الرقم التالي في مجموعته.

<<< @/public/webapp-examples/phone-order/server/customer-by-mobile.sql{sql}

<<< @/public/webapp-examples/phone-order/js/app.js{js}

## تأكيد التسليم

يرى السائق التسليمات المسندة إليه، ويُدخل ما سُلّم، ويدع العميل يوقّع على الشاشة. ويُحفظ التوقيع مرفقًا في المستند، ويُشعَر المندوب.

<<< @/public/webapp-examples/delivery-confirmation/server/mine.sql{sql}

الأسطر تنتقل داخل عمود واحد بـ `FOR JSON`، وهو يكتب المعرّف الثنائي بترميز base64: و `convert(varchar(32), l.id, 2)` يرسله نصًّا ست عشريًا كما يستخدمه بقية التطبيق.

<<< @/public/webapp-examples/delivery-confirmation/server/confirm.groovy{groovy}

- `nama.find` أولًا، و `nama.edit` فقط حين سيُحفظ التسليم: فالسجل الذي فُتح بـ `nama.edit` ولم يُحفظ يوقف الاستدعاء.
- إذا ضُغط الزر مرتين، أو أُرسل الطلب ثانية بعد انقطاع الاتصال، أجاب الاستدعاء الثاني بـ `alreadyConfirmed: true` ولم يغيّر شيئًا.

<<< @/public/webapp-examples/delivery-confirmation/js/app.js{js}

## البيع على الكاونتر

كل مسح يسعّر السلة كلها في استدعاء واحد من `nama.lookups.itemPrices`. والدفع يبني الفاتورة بـ `nama.editor`، فتكون أسعارها وعروضها وضرائبها ومجاميعها هي ما تعطيه شاشة فاتورة المبيعات، ثم يطبعها.

<<< @/public/webapp-examples/counter-sale/server/item.sql{sql}

<<< @/public/webapp-examples/counter-sale/js/app.js{js}

المحرر يرسل استدعاءً لكل حقل، فيستغرق الدفع بضع ثوانٍ؛ وتُبقي الصفحة `nama.ui.busy` في أثنائها. والفاتورة تأخذ محددات الدفتر: والدفتر الذي يخص فرعًا غير فرع دخول المستخدم يُرفض بالرسالة *... is not accessible from this context*.

## تصدير الفواتير

نقطة نهاية Groovy واحدة تؤدي ثلاثة أعمال، تختارها `action`: تنزيل فواتير الفترة ملفَّ CSV، أو إرسال الملف إلى المستخدم بالبريد، أو إرسال الفواتير إلى خدمة محاسب.

<<< @/public/webapp-examples/invoice-export/server/invoices.groovy{groovy}

- الاستعلام يختار الفواتير بالمعاملات، ثم يعطي `nama.find` كل واحدة بكل حقولها ومراجعها.
- يبدأ ملف CSV بعلامة ترتيب البايتات، فيقرأ Excel العربية صحيحة، والنص الذي يبدأ بـ `=` أو `+` أو `-` أو `@` يُوضع أمامه `'`، لأن الجدول الحسابي كان سيشغّله صيغةً.
- مفتاح الخدمة خيار Java في الخادم، فلا يوجد في أي ملف من ملفات التطبيق. ولكل طلب حد للوقت: فالاستدعاء يُبقي معاملة قاعدة البيانات مفتوحة وهو ينتظر.
- يُكتب JSON بـ Jackson؛ فـ `groovy.json` غير مثبّتة مع نما.

<<< @/public/webapp-examples/invoice-export/js/app.js{js}

## الملفات

| التطبيق | الملفات |
|---|---|
| لوحة المبيعات | [index.html](/webapp-examples/sales-board/index.html)، [app.js](/webapp-examples/sales-board/js/app.js)، [app.css](/webapp-examples/sales-board/css/app.css)، [by-branch.sql](/webapp-examples/sales-board/server/by-branch.sql)، [invoices.sql](/webapp-examples/sales-board/server/invoices.sql) |
| طلبات إجازاتي | [index.html](/webapp-examples/my-leaves/index.html)، [app.js](/webapp-examples/my-leaves/js/app.js)، [app.css](/webapp-examples/my-leaves/css/app.css)، [types.sql](/webapp-examples/my-leaves/server/types.sql)، [mine.sql](/webapp-examples/my-leaves/server/mine.sql)، [request.groovy](/webapp-examples/my-leaves/server/request.groovy)، [remove.groovy](/webapp-examples/my-leaves/server/remove.groovy) |
| طلب بالهاتف | [index.html](/webapp-examples/phone-order/index.html)، [app.js](/webapp-examples/phone-order/js/app.js)، [app.css](/webapp-examples/phone-order/css/app.css)، [customer-by-mobile.sql](/webapp-examples/phone-order/server/customer-by-mobile.sql)، [place.groovy](/webapp-examples/phone-order/server/place.groovy) |
| تأكيد التسليم | [index.html](/webapp-examples/delivery-confirmation/index.html)، [app.js](/webapp-examples/delivery-confirmation/js/app.js)، [app.css](/webapp-examples/delivery-confirmation/css/app.css)، [mine.sql](/webapp-examples/delivery-confirmation/server/mine.sql)، [confirm.groovy](/webapp-examples/delivery-confirmation/server/confirm.groovy) |
| البيع على الكاونتر | [index.html](/webapp-examples/counter-sale/index.html)، [app.js](/webapp-examples/counter-sale/js/app.js)، [app.css](/webapp-examples/counter-sale/css/app.css)، [item.sql](/webapp-examples/counter-sale/server/item.sql) |
| تصدير الفواتير | [index.html](/webapp-examples/invoice-export/index.html)، [app.js](/webapp-examples/invoice-export/js/app.js)، [app.css](/webapp-examples/invoice-export/css/app.css)، [invoices.groovy](/webapp-examples/invoice-export/server/invoices.groovy) |

وفي نسخة محلية من التوثيق توجد الملفات نفسها تحت `docs/public/webapp-examples/`.
