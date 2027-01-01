---
title: "واجهات مخصصة: عناصر HTML وتطبيقات الويب"
description: "كيف تبني صفحة مخصصة فوق نظام نما، كعنصر HTML في لوحة أو كتطبيق ويب: القواعد، ومكتبة window.nama، ونقاط نهاية SQL و Groovy على الخادم، والنشر بأدوات MCP أو عبر REST، والصلاحيات التي يضبطها مدير النظام."
entities: [WebApp]
menu: إدارة النظام ← لوحات ← تطبيق ويب
---

# واجهات مخصصة: عناصر HTML وتطبيقات الويب

الواجهة المخصصة صفحة تكتبها بنفسك (HTML و CSS و JavaScript) وتعمل داخل نظام نما، في جلسة المستخدم الذي ينظر إليها. هذه الصفحة هي عقد التأليف كاملًا: متى تستخدم عنصر HTML في لوحة ومتى تستخدم تطبيق ويب، والقواعد التي يلتزم بها الاثنان، ومكتبة `window.nama`، ونقاط نهاية تطبيق الويب على الخادم، وطريقة النشر، وما يجب أن يضبطه مدير النظام.

::: warning تتطلب إصدار 202612202115 فأحدث
لا توجد تطبيقات الويب ونقاط نهايتها بلغتي SQL و Groovy، ولا استدعاءات `window.nama` الموضحة في هذه الصفحة، إلا في الخوادم من إصدار 202612202115 فصاعداً. أما الخادم الأقدم فلا تطبيقات ويب فيه، ولا تملك عناصر HTML في لوحاته إلا [الأزرار التي تنفّذ إجراءات على السجلات](/ar/platform/bi/bi-reference-more-widget-types#zrr-tnfWdh-jrt-aal-lsjlt). ولمعرفة إصدار الخادم استدعِ `<prefix>GetAppVersion`: يجب أن يكون رقم بنائه (yyyyMMddHHmm) هو 202612202115 أو بعده.
:::

التواقيع المكتوبة لكل ما تحت `window.nama` موجودة في الملف `nama.d.ts`، ويقدّمه كل خادم نما على العنوان `apps/_sdk/nama.d.ts` (مثلًا `https://your-server/erp/apps/_sdk/nama.d.ts`). اقرأه مع هذه الصفحة. والواجهات المخصصة موجودة في الواجهة الجديدة فقط.

تطبيقات كاملة تبدأ منها في [أمثلة تطبيقات الويب](/ar/integration/web-app-examples). والكائن `nama` في نقاط نهاية Groovy موصوف في [واجهة خادم نما لـ Groovy](/ar/integration/nama-server-api-for-groovy). ووكيل البرمجة الذي يبني تطبيقًا يتبع [مهارة بناء تطبيقات الويب](https://docs.namasoft.com/skills/web-app-builder.md) (Markdown خام؛ وفي نسخة محلية من التوثيق `docs/public/skills/web-app-builder.md`).

## عنصر HTML أم تطبيق ويب

| | عنصر HTML | تطبيق ويب |
|---|---|---|
| ما هو | قطعة HTML واحدة في لوحة: **عنصر اللوحة** من نوع HTML | مجلد ملفات (صفحات وسكربتات وتنسيقات وصور ونقاط نهاية على الخادم) محفوظ في سجل **تطبيق ويب** واحد |
| أين يُفتح | في كل لوحة تحتوي العنصر | في صفحة خاصة به داخل نما، على العنوان `#/apps/<code>` |
| بياناته | استعلام العنصر نفسه، ومعه `nama.records` و `nama.lookups` | `nama.records` و `nama.lookups` ونقاط نهايته الخاصة على الخادم (`nama.app.call`) |
| `window.nama` | موجود من البداية | يُحمَّل بوسم سكربت واحد |
| اختره عندما | يكون المحتوى قطعة واحدة بين عناصر أخرى، مصدرها استعلام واحد، وبسكربت قليل، والـ HTML أقل من 100,000 حرف تقريبًا (انظر «الصفحات الكبيرة» في [عنصر HTML](/ar/platform/bi/bi-reference-more-widget-types#HTML)) | تحتاج إلى عدة شاشات، أو مكتباتك وملفاتك الخاصة، أو استعلامات SQL أو منطق خاص على الخادم، أو الشاشة كلها؛ أو تكون الصفحة كبيرة |

**فتح تطبيق الويب.** يصل إليه المستخدم من:

- وصلة في القائمة **نوعها** **تطبيق ويب** ومرجعها هو التطبيق (انظر [ما تستطيع الوصلة فتحه](/ar/platform/menus/menu-structure#m-tstTyaa-lwSl-ftHh))؛ والمستخدم الذي لا يحق له فتح التطبيق لا تظهر له الوصلة. ولفتح صفحة بعينها من التطبيق، أو لتمرير معاملات إليها، اكتب المسار داخل التطبيق في **الرابط** بالوصلة: `board.html?station=B1` يفتح `#/apps/<code>/board.html?station=B1`. و**الرابط** الفارغ يفتح ملف البداية، و**الرابط** الذي ليس فيه إلا معاملات (`?view=all`) يفتح ملف البداية بها. وزر عنصر **قائمة البطاقات (Card Menu)** يأخذ **النوع** والمرجع و**الرابط** أنفسها؛
- رابط إلى `#/apps/<code>`. وكل ما يأتي بعد الكود ينتقل إلى الصفحة: الرابط `#/apps/SALES/daily?branch=B1` يحمّل `apps/SALES/daily?branch=B1` (انظر [المسارات غير المعروفة](#lmsrt-Gyr-lmaarwf-wtTbyqt-lSfH-lwHd) قبل استخدام المسارات الداخلية). وأضف `?fs=1` ليُفتح الرابط بملء الشاشة؛
- لوحة: عنصر نوعه [تطبيق ويب](#SfH-tTbyq-wyb-aal-lwH) يعرض صفحة من التطبيق. وبهذا أيضًا يصير التطبيق تبويبًا في لوحة ذات تبويبات أو الصفحة الرئيسية لمستخدم؛
- تطبيق نما موبايل: سطر في قائمته، أو بطاقة اختصار، أو الصفحة الرئيسية نفسها، وتضبطها من النظام (انظر «تخصيص الشاشة الرئيسية والقائمة» في [دليل تطبيق نما موبايل](/ar/modules/mobile/mobile-application-guide)).

لا يوجد نوع وصلة يسرد تطبيقات الويب التي يحق للمستخدم فتحها: كل تعريف قائمة يجب أن يعرض التطبيق يحتاج إلى وصلته الخاصة.

اسم التطبيق هو عنوان تبويب المتصفح. والتطبيق غير الموجود، أو الذي لم يُحفظ قط، أو المغلق أمام المستخدم يعرض «هذا التطبيق غير متاح» (*This app is not available*).

**ملء الشاشة.** عند تفعيل **ملء الشاشة** في تطبيق الويب يختفي رأس نما وقائمته الجانبية ما دام التطبيق مفتوحًا. ويعيدهما زر صغير في الركن السفلي («الخروج من وضع ملء الشاشة»)، وكذلك `nama.app.exitFullScreen()`.

**لوحة تبدو كصفحة.** فعّل **إخفاء شريط أدوات اللوحة** في اللوحة لإخفاء الشريط الذي يعلو عناصرها (التصفية والأزرار). واللوحة ذات التبويبات تحتفظ بتبويباتها. والنقر على رسم ما زال يصفّي العناصر الأخرى؛ ولا تظهر شرائح التصفية والشريط مخفي، فتُلغى التصفية بالنقر على العنصر نفسه في الرسم مرة أخرى. وما دام الشريط مخفيًا يرى مدير النظام زرًا عائمًا صغيرًا يفتح سجل اللوحة؛ وفي وضع التعديل يظهر الشريط من جديد.

## القواعد

كل قاعدة معها سببها. التزم بها كلها، في العناصر وفي تطبيقات الويب.

| القاعدة | السبب |
|---|---|
| **لا تضع أبدًا مفتاح API أو اسم مستخدم أو كلمة مرور خاصة بنما، ولا ترويسة `Authorization`، في صفحة.** المستخدم مسجَّل دخوله بالفعل، وكل استدعاء لـ `nama` يعمل في تلك الجلسة | كل ما في الصفحة يقرؤه كل من يستطيع فتحها. والمفتاح المنسوخ من عنصر يعمل من أي مكان، بحساب صاحبه، حتى بعد حذف العنصر بزمن |
| **لا تكتب أبدًا عنوانًا مطلقًا لخادم نما** (`https://host/erp/...` أو `/erp/...`). استخدم `nama.records` و `nama.app.call` و `nama.files.url` | العنوان يختلف من عميل إلى آخر، وبين الرابط الداخلي والخارجي للعميل الواحد، وبين `/erp/` وغيره من المسارات. والعنوان المكتوب باليد يعمل على واحد منها فقط |
| **أرسل JSON واقرأ JSON.** لا تبنِ طلبًا بضمّ النصوص | النص المضموم إلى رابط أو استعلام ينكسر عند أول اسم فيه علامة اقتباس، ومنه يأتي الحقن |
| **لا تستدعِ أبدًا عناوين نما الداخلية** (`bi-dashboard` و `fieldsServlet` وطلبات الواجهة نفسها) | هي ملك الشاشات وتتغير دون إشعار. والعقد هو `nama` و[واجهة REST](/ar/integration/nama-erp-api) ونقاط نهاية تطبيقك فقط |
| **لا تستخدم أبدًا عنوان integrator (`integrator?integrator=...`) مصدرًا لبيانات صفحة** | الـ integrators مصنوعة للأنظمة الأخرى، وتُستدعى في العادة باسم مستخدم وكلمة مرور، أو بمفتاح، في العنوان. و`nama.records` يقرأ السجلات نفسها ويحفظها بحساب من ينظر إلى الصفحة، دون أي بيانات دخول |
| **لا تستخدم أبدًا عنصرًا مصدرًا لبيانات عنصر آخر** | ذلك يمر بعنوان داخلي وبمعرّف عنصر، وكلاهما يختلف في قاعدة البيانات التالية |
| **لا تقرأ أبدًا `window.top` أو `window.parent` أو HTML نما نفسه** (والاستثناء الوحيد: `window.parent.nama`، انظر [أدناه](#lHSwl-aal-windownama)) | بنية صفحات نما ومساراتها وأسماء أصنافها ليست عقدًا. والتنقل والنوافذ موجودة في `nama.openRecord` و `nama.ui` |
| **لا تحسب أبدًا سعرًا أو كمية مخزون باستعلام SQL من عندك.** استخدم `nama.lookups.itemPrice` وجدول النظام `ItemDimensionsQty` | الأسعار تأتي من قوائم الأسعار وأسعار العملاء والعروض والخصومات والضرائب، ويقررها الكود. والاستعلام الذي ينسخ قواعد اليوم يعرض غدًا سعرًا غير سعر الفاتورة |
| **ثبّت إصدار كل مكتبة تحمّلها من CDN، وأضف بصمتها `integrity`** | الصفحة تعمل بصلاحيات المستخدم. والسكربت الذي يتغير عند الـ CDN يتصرف باسم ذلك المستخدم |
| **لا تمرّر أبدًا سجلًا من `nama.records` إلى `nama.editor` ولا العكس** | هما [صيغتان مختلفتان](#SyGt-lsjl) |

المكتبة المثبَّتة تُكتب هكذا (والبصمة هي التي ينشرها الـ CDN لذلك الملف بعينه):

```html
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"
        integrity="sha384-..." crossorigin="anonymous"></script>
```

وأمران لا تمنعهما هذه القواعد:

- **مفتاح متصفح لخدمة أخرى** (مفتاح خرائط يقيّده مورّده بعنوان الصفحة) هو من إعدادات الصفحة، وليس من بيانات الدخول إلى نما. احفظه في ملف واحد من ملفات التطبيق، وقيّده عند المورّد بعناوين نما عندك.
- **سكربت مورّد لا يمكن أن يحمل بصمة** (واجهة خرائط يختلف رد عنوانها في كل طلب) يُحمَّل دون `integrity`. ثبّت ما يسمح المورّد بتثبيته (معامل الإصدار أو القناة)، واذكر مضيفيه في [CSP](#ltkhzyn-lmwqt-w-CSP) التطبيق.

## الحصول على window.nama

**في عنصر HTML** الكائن `nama` موجود من البداية؛ لا تكتب وسم سكربت. وفي العنصر المعروض في إطار مستقل (**HTMLOpenInIFrame** = `true`) تستخدم معالجات الأحداث `nama` كالمعتاد، أما الكود الذي يعمل والإطار ما زال يُحمَّل فعليه أن يستخدم `window.parent.nama`.

**في صفحة تطبيق ويب** حمّل المكتبة أولًا، قبل أي سكربت من عندك:

```html
<script src="../_sdk/nama.js"></script>
```

المسار نسبي إلى الصفحة: `../_sdk/nama.js` من صفحة في المجلد الجذري للتطبيق، و `../../_sdk/nama.js` من صفحة في مجلد أعمق بمستوى واحد. ويصبح `window.nama` جاهزًا فور تنفيذ ذلك الوسم.

**صفحة تطبيق ويب تُفتح مباشرة في المتصفح** (بعنوانها هي `.../apps/<code>/`، لا من داخل نما) تعمل ما دام المستخدم مسجَّلًا دخوله إلى نما في ذلك المتصفح، لكن بأقل. و `nama.hosted` هناك `false`:

| عند الفتح المباشر | ما يحدث |
|---|---|
| `nama.records` و `nama.lookups.itemPrice` و `itemPrices` و `nama.app.call` و `nama.app.request` و `nama.files.url` و `nama.files.upload` و `nama.gallery` | تعمل |
| `nama.currentUser()` و `nama.loginDimensions()` و `nama.ui.toast` و `nama.ui.busy` و `nama.embedApp` و `nama.approvals.isCandidate` | ترمي `NamaError` فورًا: افحص `nama.hosted` قبل استدعائها |
| `nama.editor`، و `nama.lookups.optionLabels`، و `nama.ui.confirm` و `pickRecord` و `pickDate`، و `nama.print`، و `nama.openRecord`، و `nama.openMobileScreen`، و `nama.refreshWidget`، و `nama.dashboards.show` و `showWidget`، وبقية استدعاءات `nama.approvals` | تُرفض بخطأ `NamaError` |
| `nama.app.exitFullScreen()` | لا يفعل شيئًا |
| `nama.lang` و `nama.dir` | من `<html lang dir>` في الصفحة، وإلا فمن لغة المتصفح |
| `nama.theme` | `{dark, primaryColor: '', vars: {}}`: و `dark` هو نظام ألوان المتصفح، ولا ألوان فيه |
| `nama.onThemeChange` | يتبع نظام ألوان المتصفح |

**الصفحة التي تُفتح بـ `window.open`** من صفحة تعمل داخل نما تجد نما عبر النافذة التي فتحتها (opener) وتحصل على `nama` كاملًا (و `hosted` فيه `true`). وعندها تظهر نوافذ نما وإشعاراته في تبويب نما لا في النافذة الجديدة. أما الرابط ذو `target="_blank"` فلا opener له: صفحته تُعدّ مفتوحة مباشرة.

## ما تشترك فيه كل استدعاءات nama

- **وعود (Promises).** كل استدعاء يخاطب الخادم يعيد وعدًا.
- **نوع خطأ واحد.** كل فشل هو `NamaError`: فيه `message` (بلغة المستخدم، جاهزة للعرض)، و `errors` (قائمة من `{message, fieldId?, lineIndex?, recordIndex?, record?}`)، و `status` (رمز HTTP عندما يكون الخادم هو من أجاب)، ومع حفظ أو حذف عدة سجلات `partial` (ما تم بالفعل). تعرّف عليه بالشرط `e.name === 'NamaError'` لا بـ `instanceof`.
- **قيم بسيطة.** كل ما يعود JSON بسيط وهو ملكك. أما `nama` نفسه فمجمَّد لا يُعدَّل.
- **صلاحيات المستخدم نفسه.** الاستدعاء يستطيع ما يستطيعه المستخدم بيده: صلاحيات الكيانات وصلاحيات الحقول والمحددات وقواعد التحقق كلها سارية. والاستثناء الوحيد [نقاط نهاية SQL](#nqT-nhy-SQL) الخاصة بتطبيق الويب، فهي تقرأ الجداول مباشرة.
- **عدة استدعاءات معًا.** استدعاءات `nama.records` و `nama.lookups` و `nama.files` و `nama.app` التي تُطلق معًا تعمل معًا: نما لا يصفّها في طابور ولا يحدّ عددها، وكل استدعاء طلب مستقل له حد وقته، وتنتهي بأي ترتيب (`await Promise.all([...])`). والمتصفح يرسل ستة طلبات في المرة إلى الخادم الواحد عبر HTTP/1.1 ويؤخر الباقي حتى يصل رد، وكل نقطة نهاية SQL تعمل تشغل اتصالًا بقاعدة البيانات، فأطلق بضعة استدعاءات في المرة لا مئات. و `nama.editor` هو الاستثناء: استدعاءاته [تعمل واحدًا بعد الآخر](#qwaad-wHdwd).

```js
try {
  await nama.records.save('Customer', {code: 'C-0001', name2: 'Acme Trading'});
} catch (e) {
  if (e.name !== 'NamaError') throw e;
  nama.ui.toast(e.message, 'error');
}
```

## السياق: اللغة والمظهر والمستخدم

| العضو | القيمة |
|---|---|
| `nama.version` | `8`. تحقّق من `nama.version >= 8` قبل استخدام `format` في `nama.print`، ومن `>= 7` قبل `nama.dashboards.show`، ومن `>= 6` قبل `nama.dashboards.showWidget`، ومن `>= 5` قبل `nama.openMobileScreen`، ومن `>= 4` قبل `nama.dashboard`، ومن `>= 3` قبل `nama.gallery` |
| `nama.hosted` | `true` داخل نما، و `false` في صفحة فُتحت مباشرة |
| `nama.lang` | لغة واجهة المستخدم: `ar` أو `en` أو لغة إضافية مثل `fr` |
| `nama.baseLang` | `ar` أو `en`: أيّ اسمَي البيانات يُعرض. `ar` ← `name1`، و `en` ← `name2` |
| `nama.dir` | `rtl` أو `ltr` |
| `nama.theme` | `{dark, primaryColor, vars}`: و `dark` يساوي `true` في الوضع الداكن، و `vars` فيه متغيرات الألوان المذكورة أدناه. اقرأه من جديد كلما احتجت إليه: المستخدم يستطيع التحويل إلى الوضع الداكن في أي وقت |
| `nama.onThemeChange(listener)` | يستدعي `listener(theme)` بقيمة `nama.theme` الجديدة بعد كل تغيّر في المظهر. ويعيد دالة تنهي ذلك |
| `nama.currentUser()` | `{userId, userCode, loginId, name1, name2, employeeId, employeeCode, language}` |
| `nama.loginDimensions()` | `{legalEntity, sector, branch, department, analysisSet}`: كل واحد منها هو المرجع `{entityType, id, code, name1, name2}` الذي اختاره المستخدم عند الدخول أو بعده في نافذة المحددات، أو `null`. وكل استدعاء من `nama` يرسلها إلى الخادم، فتعمل نقاط النهاية و `nama.records` و `nama.lookups` بالمحددات نفسها |

```js
document.documentElement.lang = nama.lang;
document.documentElement.dir = nama.dir;
const nameOf = ref => (nama.baseLang === 'ar' ? ref.name1 : ref.name2) || ref.code;
const branch = nama.loginDimensions().branch;          // null when the user chose no branch
title.textContent = branch ? nameOf(branch) : nameOf(nama.currentUser());
```

**الألوان.** يعطي نما الصفحة ألوان تصميمه كمتغيرات CSS: `--dsh-bg` و `--dsh-card` و `--dsh-border` و `--dsh-text` و `--dsh-title` و `--dsh-muted` و `--dsh-accent` و `--dsh-negative` و `--dsh-positive` ومن `--dsh-chart-1` إلى `--dsh-chart-8`. في العنصر هي ألوان تصميم اللوحة، أو ألوان مظهر المستخدم إذا لم يكن للوحة تصميم. وفي صفحة تطبيق ويب داخل نما توضع على `<html>` بعد تحميل الصفحة وتتبع مظهر المستخدم. ويكفي في الحالتين CSS عادي. واكتب دائمًا قيمة بديلة، لأن المتغيرات تغيب أثناء تحميل الصفحة وعند فتحها مباشرة:

```css
body  { background: var(--dsh-bg, #f5f6f8); color: var(--dsh-text, #1f2933); }
.card { background: var(--dsh-card, #fff); border: 1px solid var(--dsh-border, #d9dee5); }
```

وخلفية صفحة تطبيق الويب بيضاء إلى أن تضبط الصفحة خلفيتها.

**الوضع الداكن في ألوانك أنت.** المتغيرات تتغير من تلقاء نفسها. ولكل ما عداها مما يتوقف على الوضع الداكن (صنف CSS، ألوان رسم)، اقرأ `nama.theme.dark` وتابع تغيّره:

```js
const applyTheme = theme => document.documentElement.classList.toggle('dark', theme.dark);
applyTheme(nama.theme);
nama.onThemeChange(applyTheme);     // called after the CSS variables have changed
```

و `onThemeChange` لصفحة تطبيق ويب فُتحت من القائمة أو من رابط، أو يعرضها عنصر نوعه تطبيق ويب. أما اللوحة فترسم عناصرها من جديد عند تغيّر المظهر: يعمل سكربت العنصر من جديد وتُحمَّل الصفحة المضمّنة في [عنصر HTML](#SfH-dkhl-aanSr-HTML) من جديد، فتكفي هناك قراءة `nama.theme` مرة واحدة. أما الصفحة في عنصر نوعه تطبيق ويب فتبقى محمّلة، فتتابع المظهر بـ `onThemeChange`.

## nama.records

السجلات عبر [واجهة REST](/ar/integration/nama-erp-api)، في جلسة المستخدم، ب**الصيغة المختصرة**: المرجع كود مجرد، والتاريخ `dd-MM-yyyy`، ومجموعات الحقول كائنات متداخلة. ومعرّفات الحقول هي التي يسردها متصفح الواجهة البرمجية وأداة MCP المسماة `<prefix>DescribeFields`.

```js
// One record by code or id. null when it does not exist.
const customer = await nama.records.find('Customer', 'C-0001', {fields: ['code', 'name1', 'name2', 'contactInfo.email']});

// One page of a list. total counts every matching record, over all pages. An empty result is {records: [], total: 0}.
const {records, total} = await nama.records.list('SalesInvoice', {
  criteria: 'customer.code,Equal,C-0001,AND;valueDate,GreaterThanOrEqual,01-12-2026,AND;',
  orderBy: 'valueDate:desc',
  page: 1, pageSize: 50,                               // default 25, at most 1000
  fields: ['code', 'valueDate', 'money.netValue']      // ask only for what you show
});
for (const inv of records) console.log(inv.code, inv.valueDate, inv.money.netValue);

// Create or update: a record whose code or id exists is updated, otherwise created.
const {saved} = await nama.records.save('Customer', {code: 'C-0001', name2: 'Acme Trading', contactInfo: {email: 'info@acme.example'}});
console.log(saved[0].id, saved[0].code);

// Delete by code or id (one, or an array).
await nama.records.remove('Customer', 'C-0001');
```

**المعايير.** نص واحد: شروط تُكتب `fieldId,Operator,value,AND;` الواحد بعد الآخر. والجزء الأخير `AND` أو `OR`.

| | |
|---|---|
| العوامل | `Equal` و `NotEqual` و `GreaterThan` و `GreaterThanOrEqual` و `LessThan` و `LessThanOrEqual` و `StartsWith` و `NotStartsWith` و `EndsWith` و `NotEndWith` و `Contains` و `NotContain` و `In` و `NotIn` و `OpenBracket` و `CloseBracket` |
| المرجع | بكوده أو بمعرّفه: `customer.code,Equal,C-0001,AND;` أو `customer.id,Equal,<id>,AND;` |
| التاريخ | `dd-MM-yyyy`: مثل `valueDate,GreaterThanOrEqual,01-12-2026,AND;` |
| عدة قيم | `In` و `NotIn`، والقيم يفصل بينها `@A=@X`: مثل `branch.code,In,B1@A=@XB2,AND;` |

**الترتيب.** `'code'` أو `'valueDate:desc,code'` أو `['valueDate:desc', 'code']`.

**الحفظ.**

- أرسل الحقول التي تقصد ضبطها فقط.
- أسطر الجدول (`details` و `items` وغيرهما) لها قواعدها: انظر **أسطر سجل محفوظ** أدناه. وفي السجل الجديد أرسل الأسطر كما هي.
- طريقة كتابة كل نوع من القيم (التاريخ، الوقت، علامة الاختيار، المرجع الذي قد يشير إلى أكثر من نوع كيان، المرفق) في [صيغتا السجل](#SyGt-lsjl).
- الخيارات: `draft` و `addRecord` و `updateRecord` و `addToCurrentLines` و `trimExtraSpaces` و `useUserDimension` و `ignoreUnfoundReferences` و `continueOnErrors` و `fields` (حقول إضافية تعود مع كل سجل محفوظ). ومعانيها في [خيارات الاستيراد](/ar/integration/nama-erp-api#khyrt-lstyrd).
- الحفظ المرفوض يُرفض بخطأ `NamaError`: تحمل `error.errors` رسائل الخادم، و `error.status` يساوي 400 إذا لم يُحفظ شيء.
- عدة سجلات في استدعاء واحد **ليست** معاملة واحدة. يتوقف الاستدعاء عند أول فشل ويُرفض؛ و `error.partial.saved` يسرد ما حُفظ بالفعل، و `error.errors[i].recordIndex` يخبرك أي سجل فشل، و `error.status` يساوي 200 إذا حُفظ سجل واحد على الأقل. ومع `continueOnErrors: true` (والافتراضي هنا `false`، بخلاف واجهة REST) تُجرَّب السجلات الباقية كذلك، ويُرفض الاستدعاء في كل الأحوال.
- إذا لم يكن للمستخدم أن يعدّل بعض الحقول المرسلة، حُفظ السجل دونها وحملت النتيجة `fieldsLeftUnchanged`.
- `save` يشغّل قواعد التحقق على الخادم والحسابات التي يجريها الخادم عند كل حفظ: ففي فاتورة مبيعات أُرسل فيها صنف كل سطر وكميته وسعر وحدته تُحسب إجماليات الأسطر وإجماليات المستند (`money`) ورسوم أسطر الدفع. ولا يشغّل منطق حقول الشاشة: لا سعر من قائمة أسعار، ولا أصناف مجانية أو مرتبطة من عرض، ولا قالب قيم افتراضية، ولا قيمة افتراضية تعتمد على حقل آخر. وإذا وجب أن يساوي المستند ما تنتجه الشاشة فاستخدم [`nama.editor`](#namaeditor). ولفاتورة مبيعات سعّرت الصفحة أسطرها انظر [حفظ فاتورة مبيعات من هذه الأسعار](#HfZ-ftwr-mbyaat-mn-hdhh-lsaar).

**أسطر سجل محفوظ.** الجدول الذي لا ترسله تبقى أسطره. والجدول الذي ترسله يُطابَق كل سطر مرسل فيه مع سطر مخزَّن، وتُحذف الأسطر المخزَّنة التي لم يُطابَق معها سطر مرسل:

| السطر المرسل | ما يحدث |
|---|---|
| فيه `id` سطر مخزَّن | يُعدَّل ذلك السطر: تُضبط الحقول المرسلة وتبقى الأخرى |
| فيه `id` ليس في السجل | سطر جديد |
| ليس فيه `id` | يُكتب فوق السطر المخزَّن الذي في الموضع نفسه (أول مرسل فوق أول مخزَّن، وهكذا)، وكل حقل لا يرسله يحتفظ بقيمة ذلك السطر: خصمه وملاحظته وارتباطه بسطر آخر. وبعد آخر سطر مخزَّن يكون سطرًا جديدًا |

- **لا ترسل أبدًا أسطرًا دون `id` فوق سجل له أسطر.** الحفظ يجيب بالرمز 200 وقد يكون المستند خطأ. مثال: فاتورة المبيعات تخزّن الصنف المجمع (تركيبة في مطعم) وبعده أسطر مكوناته؛ والسطر المرسل دون `id` إذا وقع على سطر مكوّن بقي مكوّنًا وضاع، بسعره وإجماليه.
- **لاستبدال كل الأسطر** أعطِ كل سطر مرسل معرّفًا جديدًا: `id: crypto.randomUUID()` (يوفّرها المتصفح مع HTTPS ومع `localhost`). أو احفظ `details: []` أولًا ثم الأسطر في حفظ ثانٍ.
- **لتعديل سطر واحد أو حذفه** اقرأ المعرّفات (`fields: ['items.id', 'items.code']`)، ثم أرسل `{id}` وحده لكل سطر يبقى، و `{id, <الحقول المعدَّلة>}` للسطر المراد تعديله، واترك السطر المراد حذفه.
- مع `{addToCurrentLines: true}` يُضاف كل سطر مرسل بعد الأسطر المخزَّنة، ولا تُطابَق المعرّفات.

**المسودات.** `save(type, record, {draft: true})` يحفظ مسودة: لا تُفحص الحقول المطلوبة ولا قواعد التحقق. و `documentFileStatus` في المسودة هو `Draft` وكودها ينتهي بـ `@draft` (`SINV0000004@draft`).

- اعرضها بـ `criteria: 'documentFileStatus,Equal,Draft,AND;'`؛ و `find` و `remove` يأخذان كود المسودة أو معرّفها.
- حفظ كود المسودة أو معرّفها مع `{draft: true}` يبقيها مسودة.
- حفظ كود المسودة أو معرّفها **دون** `draft` يرحّلها: تعمل قواعد التحقق (المسودة غير المكتملة تُرفض بالرمز 400 وتبقى مسودة)، ويحتفظ السجل بـ `id` ويأخذ كوده الحقيقي (`SINV0001281`). وكود `@draft` لا يجده بعد ذلك.
- رقم المسودة يُستخدم من جديد بعد ترحيلها: فاجعل `id`، لا الكود، هوية المستند المعلَّق.

### جداول النظام والمخزون

`nama.records.listSystemTable(table, options)` يقرأ أحد جداول نما الخاصة، للقراءة فقط. والخيارات هي خيارات `list` ومعها `groupBy`: تُجمَّع الصفوف بتلك الحقول، وتُجمع قيم الحقول الرقمية غير المجمَّع بها.

الجداول: `ItemDimensionsQty` و `SalesPriceSysLine` و `InvItemCode` و `DebtLine` و `DimensionsBalance` و `ItemLot` و `ItemSerial` و `RewardPointTransactionSysEntry` و `SysVacationsBalance`. وحقولها، وأي الصفوف يحصل عليها المستخدم، في [واجهة جداول النظام](/ar/integration/nama-erp-api#wjh-jdwl-lnZm-System-Tables-API). ويحتاج المستخدم إلى سطر للجدول في **صلاحيات جداول النظام** في ملف صلاحياته، حتى لو كان الملف يعطي كل الصلاحيات (مدير النظام وحده لا يحتاج إليه)؛ وإلا رُفض الاستدعاء بالرمز 403.

المخزون هو `ItemDimensionsQty`. الحقل `data.net` هو الكمية الموجودة، و `data.netWithReservation` الكمية الباقية بعد الحجوزات، وكلاهما بالوحدة الأساسية للصنف:

```js
const stock = await nama.records.listSystemTable('ItemDimensionsQty', {
  criteria: 'dimensions.item.code,Equal,ITM-001,AND;',
  groupBy: ['dimensions.item', 'dimensions.specificDimensions.warehouse'],
  fields: ['data.net', 'data.netWithReservation']
});
for (const row of stock.records) {
  const warehouse = row.dimensions.specificDimensions.warehouse;       // {id, code, name1, name2}
  console.log(warehouse.code, row.data.net, row.data.netWithReservation);
}
```

ودون `groupBy` يعيد الاستدعاء نفسه صفًا لكل مراجعة ومقاس ولون ودفعة وسيريال يحتفظ بها الصنف في المخزن.

## nama.lookups.itemPrice

سعر بيع الصنف تمامًا كما يحصل عليه سطر المبيعات: قوائم الأسعار وأسعار العملاء والعروض والخصومات والضرائب. المطلوب هو `item` فقط. وكل مرجع كود؛ ويُقبل أيضًا المعرّف، أو كائن مرجع فيه `id` أو `code` (عنصر من `nama.loginDimensions()`، أو حقل من سجل).

```js
const price = await nama.lookups.itemPrice({
  item: 'ITM-001',
  quantity: 3,                 // default 1
  uom: 'BOX',                  // default: the item's default sales unit, else its base unit
  customer: 'C-0001',
  date: '17-12-2026',          // default: today
  term: 'SI-CASH'              // a sales document term: its pricing options, tax plan and taxable setting apply
});
console.log(price.unitPrice, price.totalDiscount, price.priceAfterDiscount, price.netValue);
```

| حقل الطلب | المعنى |
|---|---|
| `item` و `uom` و `quantity` و `date` و `customer` و `term` | كما في المثال |
| `salesMan` | يُستخدم فقط إذا كان نما مضبوطًا على التسعير بمندوب المبيعات؛ وإلا استُخدم موظف المستخدم نفسه |
| `book` | دفتر مستند مبيعات: يعطي محدداته. ولا يختار توجيهًا: أرسل `term` أيضًا إذا كان للمستند توجيه |
| `currency` | عملة المستند. تُستخدم للتقريب فقط: لا تختار قائمة أسعار، والسعر لا يُحوَّل أبدًا (انظر `currencyMismatch`) |
| `taxable` | علامة «خاضع للضريبة» في المستند. مع `term` يخضع السطر للضريبة إذا كان خيار التوجيه أو هذه العلامة مفعّلًا. ودون `term` تُحسب الضرائب ما لم ترسل `taxable: false` |
| `dimensions` | `{legalEntity, sector, branch, department, analysisSet}`. وكل ما يغيب منها يأتي من الدفتر، وإلا فمن محددات دخول المستخدم |
| `itemDimensions` | `{size, color, revision, box, lotId, warehouse, locator}`. و `warehouse` و `locator` يُقبلان ولا يغيّران أي سعر |

| حقل الرد | المعنى |
|---|---|
| `item` و `uom` | مرجعان `{entityType, id, code, name1, name2}` |
| `quantity` و `date` | ما طُلب |
| `pricingQuantity` | الكمية التي يُسعَّر عليها السطر. تختلف عن `quantity` فقط إذا كان للصنف حد أدنى لكمية البيع |
| `unitPrice` و `defaultPrice` و `minPrice` و `maxPrice` | للوحدة الواحدة، بوحدة القياس المطلوبة. و `unitPrice` يساوي `0` إذا لم يجد نما سعرًا |
| `priceList` و `currency` | قائمة الأسعار التي جاء منها السعر وعملتها. **والمفتاحان يغيبان عن الرد** إذا لم يأتِ السعر من قائمة أسعار: اقرأهما هكذا `price.priceList?.code`. أما `minPrice` و `maxPrice` فيغيب كل منهما إذا لم يكن له قيمة في التسعير، بقائمة أسعار أو بدونها |
| `currencyMismatch` | `true` إذا سمّى الطلب عملة ولقائمة الأسعار عملة أخرى. وعندها يكون `unitPrice` بعملة قائمة الأسعار (`currency`) دون تحويل |
| `discounts` | الخصومات السارية فقط: `{slot (من 1 إلى 8), percent, value, maxPercent, minPercent, offerLineId}`. و `percent` نسبة مئوية دائمًا؛ و `value` للكمية كلها |
| `taxable` | هل خضع السطر للضريبة، بعد `term` و `taxable` اللذين أرسلتهما |
| `taxes` | الضرائب السارية فقط: `{slot (من 1 إلى 4), percent, value}`. و `value` للكمية كلها |
| `total` و `totalDiscount` و `priceAfterDiscount` و `netValue` | إجماليات لـ `pricingQuantity`: قبل الخصومات (`unitPrice` × `pricingQuantity`)، ثم الخصومات، ثم بعد الخصومات وقبل الضرائب، ثم بعد الضرائب |
| `unitPriceAfterDiscount` | `priceAfterDiscount` / `pricingQuantity` |

- الأصناف المجانية أو المرتبطة التي يضيفها عرض إلى المستند ليست في الرد.
- لعدة أصناف استخدم [`nama.lookups.itemPrices`](#aad-Snf-fy-stdaa-wHd)، لا استدعاءً لكل صنف.
- الرد هو ما يحصل عليه سطر مبيعات جديد بالمدخلات نفسها. والمستند يطبّق بعد أسطره أشياء أخرى (خصم المستند مثلًا): لإجماليات مستند كامل استخدم [`nama.editor`](#namaeditor).
- الكود غير المعروف يُرفض بالرمز 404 وبرسالة تسمّي حقل الطلب. و `quantity` أو `date` غير صحيح، أو غياب `item`، أو `term` أو `book` ليس لمستند مبيعات، يُرفض بالرمز 400.

### عدة أصناف في استدعاء واحد

`nama.lookups.itemPrices(requests, shared?)` يسعّر قائمة: بطاقات كتالوج، أو أسطر سلة.

```js
const prices = await nama.lookups.itemPrices(
  items.map(i => ({item: i.code})),                      // each entry is a request as itemPrice takes it
  {customer: 'C-0001', term: 'SI-CASH', book: 'SINV'});  // the fields every entry shares
prices.forEach((p, n) => p.error ? showNoPrice(items[n], p.error.message) : showPrice(items[n], p.unitPrice));
```

- الردود تأتي قائمة واحدة بترتيب `requests`. وكل رد هو ما يجيب به `itemPrice` لذلك العنصر: كل صنف يُسعَّر وحده، كسطر منفرد في مستنده.
- `shared` فيه حقول الطلب المشتركة بين العناصر. والحقل الذي يحمله العنصر نفسه يحل محل المشترك كله (`dimensions` لا تُدمج).
- العنصر الذي لا يمكن تسعيره يُجاب في موضعه بـ `{error: {message, status}}`، وهما الرسالة والرمز اللذان كان `itemPrice` سيرفض بهما، وتحتفظ العناصر الأخرى بأسعارها. والاستدعاء نفسه لا يُرفض إلا إذا لم يمكن تسعير أي عنصر: انتهت الجلسة، أو `requests` ليست قائمة، أو فيها أكثر من 500 عنصر.
- 500 عنصر على الأكثر في الاستدعاء الواحد (الرمز 400 فوق ذلك): أرسل القائمة الأطول على أجزاء.
- الصنف يستغرق نحو 0.1 ثانية، مقابل 0.3 ثانية لاستدعاء `itemPrice` واحد، لأن العميل والتوجيه والدفتر والمحددات تُقرأ مرة واحدة للقائمة. والقائمة التي فيها 16 عنصرًا أو أكثر تُرسل في طلبات معًا، أربعة على الأكثر، وتعود قائمة واحدة: 24 صنفًا في ثانية واحدة و 370 صنفًا في 9 ثوانٍ على خادم غير مشغول، حيث استغرق 370 استدعاء `itemPrice`، ثمانية معًا، 15 ثانية.
- وفي كتالوج، سعّر البطاقات التي يراها المستخدم، لا قائمة الأصناف كلها، واحتفظ بالردود لكل عميل.

### حفظ فاتورة مبيعات من هذه الأسعار

الصفحة التي عندها رد الاستعلام لكل سطر تستطيع حفظ الفاتورة بـ `nama.records.save` واحد، دون المحرر:

```js
const head = {book: 'SINV', term: 'CSI', customer: 'C-0001', legalEntity: '001', branch: '02', sector: '02', warehouse: '00'};
const prices = await nama.lookups.itemPrices(cart.map(l => ({item: l.item, quantity: l.qty})),
                                             {customer: head.customer, term: head.term, book: head.book});
const details = cart.map((l, n) => {
  const p = prices[n];                                   // test p.error first
  const price = {unitPrice: p.unitPrice};
  for (const d of p.discounts) price['discount' + d.slot] = {percentage: d.percent};
  return {item: {item: l.item}, quantity: {quantity: {primeQty: {value: p.pricingQuantity, uom: p.uom.code}}}, price};
});
const {saved} = await nama.records.save('SalesInvoice', {...head, details}, {fields: ['money.netValue']});
```

| من رد الاستعلام | إلى السطر |
|---|---|
| `unitPrice` | `details.price.unitPrice` |
| كل عنصر في `discounts`: `slot` و `percent` | `details.price.discount<slot>.percentage`. والحفظ يحسب القيمة |
| `pricingQuantity` و `uom.code` | `details.quantity.quantity.primeQty.value` و `.uom` |
| `taxes` | لا شيء. الحفظ يحسب ضرائب السطر بنفسه؛ ونسبة ضريبة مرسلة مع السطر تعطي سطرًا خطأ |
| `total` و `totalDiscount` و `priceAfterDiscount` و `netValue` | لا شيء. الحفظ يحسب إجماليات السطر والمستند |

والفاتورة المحفوظة هكذا تساوي أسعارُ كل سطر فيها وخصوماته وضرائبه وصافيه، وإجمالياتُ المستند (`money`)، ما في الفاتورة نفسها مبنيةً بـ `nama.editor`، في هذه الحالات: صنف سعره من قائمة أسعار، وقائمة أسعار خاصة بالعميل، وعرض يخصم على السطر، وصنف خاضع للضريبة.

وما **لا** يفعله هذا الحفظ، وتفعله الشاشة والمحرر:

- **الأسعار والعروض.** السطر المرسل دون `unitPrice` يُحفظ بسعر 0 ودون خطأ، وخصم العرض لا يوجد إلا إذا أرسلت الصفحة نسبته.
- **الأصناف المجانية والمرتبطة.** الأسطر التي يضيفها العرض إلى المستند لا تُضاف. ولعرض كهذا، ولعرض يعتمد على الأسطر الأخرى، ولخصم المستند، استخدم [`nama.editor`](#namaeditor).
- **رأس المستند.** لا يأتي شيء من الدفتر ولا من قالب قيم افتراضية: دون `legalEntity` أو `warehouse` يُرفض الحفظ. والمندوب هو [مندوب الحفظ](#qwaad-wHdwd)، لا مندوب القالب.
- **القيم المنسوخة.** عنوان العميل (`shippingAddress`)، واسما الصنف في السطر (`details.item.itemName1` و `itemName2`)، وارتباط السطر بعرضه (`details.freeOfferLineId`) تبقى فارغة.

## nama.lookups.optionLabels

`nama.lookups.optionLabels(entityType, fieldId)` يعطي تسميات خيارات حقل قائمة (enum) بلغة المستخدم، كما تعرضها شاشات نما. داخل نما فقط.

```js
const status = await nama.lookups.optionLabels('VacationDocument', 'documentFileStatus');
// {Draft: 'مسودة', ApprovalPending: 'بانتظار موافقة', ApprovalReturned: 'تم الإرجاع', ApprovalRejected: 'تم الرفض', Stable: 'ثابت', Cancelled: 'ملغي'}
cell.textContent = status[row.documentFileStatus] ?? row.documentFileStatus;
```

- المفاتيح هي معرّفات الخيارات التي في السجلات؛ وفي الواجهة الإنجليزية يجيب الاستدعاء نفسه بـ `{Draft: 'Draft', ...}`.
- عمود الجدول يُسمّى مع جدوله: `optionLabels('WebApp', 'accessControl.allowDisallow')`.
- الحقل الذي ليس قائمة، والمعرّف الذي ليس في الكيان، يُرفضان بخطأ `NamaError`.

## nama.editor

منطق شاشة التعديل نفسه دون الشاشة: القيم الافتراضية، وقالب الدفتر، والأسعار والضرائب والخصومات وقواعد التحقق، تمامًا كما يحصل عليها مستخدم يكتب في الشاشة. استخدمه عندما تنشئ الصفحة مستندًا أو تعدّله ويجب أن تنتهي إلى السجل نفسه الذي كانت الشاشة ستنتجه. ويعمل داخل نما فقط.

وهو لا يحتفظ بحالة. أنت تمسك السجل ككائن بسيط، تعدّله، تمرّره كاملًا، ثم تكمل بـ `record` الذي في الرد:

| الاستدعاء | ما يفعله |
|---|---|
| `nama.editor.load(entityType, idOrCode)` | السجل كما تحمّله شاشة التعديل |
| `nama.editor.newRecord(entityType, defaults?)` | سجل جديد غير محفوظ بالقيم الافتراضية للشاشة. و `defaults` حقول رأس فقط، تُضبط واحدًا واحدًا بالترتيب المكتوب، ويتبع كلًّا منها منطق حقله. والقيمة الافتراضية لحقل تعطّله الشاشة لا تُضبط وتعود في `errors`؛ وتُضبط القيم الأخرى مع ذلك |
| `nama.editor.fieldChanged(entityType, record, fieldId, lineIndex?)` | يشغّل ما تشغّله الشاشة بعد أن يغيّر المستخدم ذلك الحقل. اضبط القيمة الجديدة في `record` أولًا. وعمود جدول التفاصيل يُكتب `details.<مسار العمود>` ويحتاج إلى `lineIndex` (يبدأ من 0). والتغيير الذي لا تسمح الشاشة للمستخدم به يُرفض: انظر `skipped` [أدناه](#bmdh-yjyb-stdaa-lmHrr) |
| `nama.editor.addLine(entityType, record, detailId, lineIndex?)` | يضيف سطرًا فارغًا إلى الجدول `detailId` (مثل `details`) كما يفعل إدراج السطر في الشاشة: عند `lineIndex`، أو بعد آخر سطر إذا لم يُذكر |
| `nama.editor.removeLine(entityType, record, detailId, lineIndex)` | يحذف ذلك السطر كما يفعل حذف السطر في الشاشة: يُعاد حساب الإجماليات |
| `nama.editor.save(entityType, record, {draft}?)` | يحفظ عبر حفظ الشاشة نفسه |

### مثال: إنشاء فاتورة مبيعات وحفظها

```js
// lines: [{item: 'ITM-001', qty: 3}, ...]
async function createInvoice(customerCode, lines) {
  const editor = nama.editor;
  const check = result => {
    if (result.errors.length) throw new Error(result.errors[0].message);
    if (result.skipped) throw new Error('Nama does not allow this change now');   // e.g. a line cell while the invoice has no book
    return result.record;
  };

  // 1. A new invoice. The book and the term come from the user's defaults; when there are none, name them:
  //    newRecord('SalesInvoice', {book: {code: '...'}, term: {code: '...'}, customer: {code: customerCode}})
  let inv = check(await editor.newRecord('SalesInvoice', {customer: {code: customerCode}}));

  // 2. One line at a time: add the line, set the item, then the quantity, with fieldChanged after each.
  for (const line of lines) {
    inv = check(await editor.addLine('SalesInvoice', inv, 'details'));
    const i = inv.details.length - 1;

    inv.details[i].item = {item: {code: line.item}};
    inv = check(await editor.fieldChanged('SalesInvoice', inv, 'details.item.item', i));
    // the line now has its unit: inv.details[i].quantity.quantity.primeQty.uom

    inv.details[i].quantity.quantity.primeQty.value = line.qty;
    inv = check(await editor.fieldChanged('SalesInvoice', inv, 'details.quantity.quantity.primeQty.value', i));
    // the line now has its unit price, discounts, taxes and net value, and the invoice its totals
  }

  // 3. Save. A refused save rejects with a NamaError.
  return (await editor.save('SalesInvoice', inv)).record;    // now with its id and code
}

saveButton.onclick = async () => {
  nama.ui.busy(true);
  try {
    const inv = await createInvoice('C-0001', [{item: 'ITM-001', qty: 3}, {item: 'ITM-002', qty: 1}]);
    nama.ui.toast('Saved ' + inv.code);
    await nama.print({entityType: 'SalesInvoice', id: inv.id, code: inv.code});
  } catch (e) {
    nama.ui.toast(e.message, 'error');
  } finally {
    nama.ui.busy(false);
  }
};
```

### أين تقع القيم في السجل

القيمة تقع عند مسار معرّف حقلها، وهو المعرّف نفسه الذي تستخدمه الشاشة و `fieldChanged`. في فاتورة المبيعات:

| القيمة | المسار | الشكل |
|---|---|---|
| مرجع (العميل، الدفتر، الصنف، الوحدة) | `customer`، `details[i].item.item` | `{entityType, id, code, name1, name2, ...}`: و `name1` الاسم العربي و `name2` الاسم الإنجليزي. احتفظ بالمفاتيح الأخرى |
| صنف السطر | `details[i].item.item` | مرجع. و `details[i].item.itemCode` الكود كما كُتب |
| كمية السطر ووحدته | `details[i].quantity.quantity.primeQty` | `{value, uom}`: و `uom` مرجع يملؤه الصنف |
| سعر الوحدة في السطر | `details[i].price.unitPrice` | رقم. يُملأ عند ضبط **الكمية** لا عند ضبط الصنف، كما في الشاشة |
| إجمالي السطر قبل الخصومات | `details[i].price.price` | رقم: الكمية × سعر الوحدة |
| خصومات السطر وضرائبه | `details[i].price.discount1` إلى `discount8`، و `details[i].price.tax1` إلى `tax4` | `{percentage, value, afterValue}` |
| صافي السطر | `details[i].price.netValue` | رقم |
| مخزن السطر | `details[i].specificDimensions.warehouse` | مرجع |
| إجماليات المستند | `money.total`، `money.netValue`، `money.remaining`، `money.discount1Total` إلى `discount8Total`، `money.tax1Total` إلى `tax4Total` | أرقام |
| خصم المستند | `money.headerDiscount` | `{percentage, value, afterValue}` |
| التواريخ | `valueDate` | `'2026-12-18 00:00:00.000'` |
| الوقت | `deliveryTime` | `'1970-01-01 19:30:00.000'`. والمفتاح غائب إلى أن تكون له قيمة |
| السداد | `paymentLines[i].paymentMethod`، `paymentLines[i].paymentValue` | مرجع إلى طريقة سداد، ورقم. أضف السطر بـ `addLine(type, record, 'paymentLines')`، واضبط كلًّا منهما واستدعِ `fieldChanged` بـ `'paymentLines.paymentMethod'` و `'paymentLines.paymentValue'`: ينقص `money.remaining` عندها بالقيمة المسددة |

لتغيير واحدة منها، اضبطها عند مسارها واستدعِ `fieldChanged` بالمسار نفسه معرّفًا للحقل: `inv.details[0].price.discount1.percentage = 10`، ثم `fieldChanged('SalesInvoice', inv, 'details.price.discount1.percentage', 0)`. والرقم الذي لم يملأه المنطق بعد قد يكون غائبًا بدلًا من `0`.

### بماذا يجيب استدعاء المحرر

كل استدعاء ينتهي إلى `{record, messages, errors, fieldStates, flags}`.

| الجزء | المعنى |
|---|---|
| `record` | السجل الذي تكمل به. وهو **يحل محل** الذي مرّرته: ربما تغيّرت حقول أخرى، وبعد قالب الدفتر يصير السجل كله سجلًا آخر |
| `messages` | `[{type: 'info' أو 'warning', message}]`: ما كانت الشاشة ستعرضه كإشعار. ونما لا يعرضها: اعرض ما تريده منها بـ `nama.ui.toast` |
| `errors` | `[{message, fieldId?, lineIndex?}]`: ما كانت الشاشة ستعرضه كخطأ؛ ونما لا يعرضها كذلك. والاستدعاء مع ذلك **ينجح**: افحص `errors.length` دائمًا. والمرجع المضبوط بـ `{code}` ولم يُعثر عليه يعود كما هو مع عنصر هنا، ولا يعمل منطق الحقل |
| `fieldStates` | ما كانت الشاشة ستعطّله أو تخفيه: `{header: {fieldId: {readOnly?, hidden?}}, details: {details: [{'details.item.item': {readOnly?, hidden?}}, ...]}}`، عنصر لكل سطر بترتيب الأسطر. ولا تُسرد إلا الحقول التي لها حالة: الحقل الغائب قابل للتعديل وظاهر. وهي حالات السجل الذي مرّرته، فاقرأها من آخر رد. ارسم مدخلاتك منها: عطّل ما هو `readOnly`، واترك ما هو `hidden` |
| `flags` | ما كانت الشاشة ستفعله من تلقاء نفسها ولم يفعله المحرر. `navigationSuppressed`: إجراء أراد الانتقال إلى شاشة أخرى ولم يُتَّبع. وبقية الأعلام موصوفة في `nama.d.ts`. وكائن فارغ إذا لم يكن هناك شيء |
| `skipped` | مع `fieldChanged` و `addLine` و `removeLine` فقط: `'readOnly'` تعني أن الشاشة ما كانت لتسمح للمستخدم بهذا التغيير، فلم يعمل شيء ولم يُرسل أي طلب. و `errors` و `messages` فارغتان. والأسباب: السجل لا يمكن تعديله (مراجَع، ملغى، تحت الموافقة، لا صلاحية تعديل)؛ ومع `fieldChanged`: الشاشة تعطّل ذلك الحقل أو لا تعرضه لهذا السجل وهذا المستخدم (حقل نظام، حقل مقفل بموافقة أو بقاعدة، حقل لا يحق للمستخدم تعديله، خلية سطر والمستند دون دفتر)؛ ومع استدعاءَي الأسطر: الجدول لا يسمح بإضافة الأسطر أو حذفها. و `record` هو السجل **كما مرّرته**، وما زال يحمل القيمة التي كتبتها: أعد القيمة السابقة بنفسك. افحص `skipped` دائمًا |

ما **يُرفض** بخطأ `NamaError`: `load` لسجل غير موجود أو لا يحق للمستخدم فتحه، و `fieldChanged` بمعرّف حقل ليس في الكيان أو بعمود دون `lineIndex` صحيح، و `addLine` و `removeLine` بقيمة `detailId` ليست جدولًا في الشاشة أو بقيمة `lineIndex` خارج المدى، و `save` يرفضه الخادم أو يتراجع عنه المستخدم (وتحمل `error.errors` الحقلين `fieldId` و `lineIndex` حيث يسمّيهما الخادم).

### قواعد وحدود

- **خذ السجل من `load` أو `newRecord` فقط.** لا تكتب سجلًا من الصفر، ولا تمرّر سجلًا بالصيغة المختصرة. وأعد الكائن كاملًا، بالمفاتيح التي لا تفهمها (المعرّفات، و `prevalidationResult` وغيره من مفاتيح العمل الداخلي).
- **المراجع كائنات.** عندما تضبط مرجعًا يكفي `{code: 'C-0001'}` أو `{id: '...'}` أو ما أعاده `nama.ui.pickRecord`، لكن في الحقل الذي تسمّيه بعدها في `fieldChanged` فقط (أو في القيم الافتراضية لـ `newRecord`): ذلك الاستدعاء يكمله. والحقل الذي قد يشير إلى أكثر من نوع كيان يحتاج إلى `entityType` أيضًا. ويُبحث عن الكود كما يبحث بحث الشاشة نفسه، فالسجل الذي لا يعرضه الحقل يُرفض.
- **الأسطر.** أضف السطر بـ `addLine` واحذفه بـ `removeLine`: يشغّلان ما يشغّله الجدول (حالات خلايا السطر الجديد، والإجماليات بعد الحذف، والمنطق المربوط بإدراج سطر أو حذفه). والسطر المضاف إلى المصفوفة يدويًا لا حالات لخلاياه، فلا تسرد `fieldStates` شيئًا له ولا يُرفض أي تغيير فيه. والسطر المحذوف من المصفوفة يدويًا يترك الإجماليات كما كانت حتى أول `fieldChanged` بعده. ولكل سطر `id`: احتفظ به. وإجراءا نسخ السطر ونقله في الجدول غير موجودين هنا.
- **الدفتر والتوجيه قبل الأسطر.** في المستند، تبقي الشاشة خلايا الأسطر معطّلة حتى يُضبط الدفتر. و `newRecord` يملأ الدفتر والتوجيه من القيم الافتراضية للمستخدم؛ وإذا عاد `record.book` فارغًا فمرّرهما في `defaults`.
- **القيم الافتراضية هي قيم الشاشة، لا قيم حفظ REST.** `newRecord` يعطي ما يعطيه زر **جديد** في الشاشة لهذا المستخدم: القيم الابتدائية للكيان نفسه، ثم قالب الدفتر، وإلا [قالب القيم الافتراضية](/ar/platform/everyday-tools/default-values-templates) الساري على المستخدم، ثم منطق الحقول. أما `nama.records.save` وواجهة REST فلا يطبّقان أي قالب: الحقل الغائب يأخذ القيمة الابتدائية للكيان فقط. ولذلك قد يختلف الاثنان للمستخدم نفسه. ومندوب المبيعات في فاتورة المبيعات هو المثال: الحفظ يملؤه بموظف المستخدم نفسه (إذا كان [استخدام الموظف الحالي كبائع آليا](/ar/platform/global-config/global-config-sales#lmndwb) مفعّلًا في الإعدادات العامة وكان ذلك الموظف مندوب مبيعات)، وإلا فبمندوب العميل؛ ثم تستبدل به الشاشة والمحرر مندوب القالب إن كان في القالب مندوب. فاقرأ ما أجاب به `newRecord`، ومرّر في `defaults` كل قيمة يجب أن تكون في المستند.
- **معرفة الجدول وأعمدته.** المعرّفات هي معرّفات حقول الصيغة المختصرة: [متصفح الواجهة البرمجية](/ar/integration/nama-erp-api#nZr-aam-aal-mtSfH-lwjh-lbrmjy-API-Browser) وأداة MCP المسماة `<prefix>DescribeFields` يسردان كل جدول بأعمدته (`paymentLines`، `paymentLines.paymentMethod`). وفي السجل الجديد كل جداول الكيان موجودة مصفوفاتٍ فارغة، والسطر الآتي من `addLine` ليس فيه إلا `id`: تظهر أعمدته عندما تصير لها قيم، فاقرأ مساراتها من تلك القوائم أو من سجل محفوظ (`editor.load`).
- **أشكال القيم.** لكل نوع من القيم شكل واحد، وكلها مسرودة في [صيغتا السجل](#SyGt-lsjl). والتاريخ أو الوقت أو الرقم أو علامة الاختيار أو المرجع أو المرفق بشكل آخر (`deliveryTime: '19:00'`) يرفض الاستدعاء بخطأ `NamaError` تسمّي رسالته و `errors[i].fieldId` الحقل؛ ولا يُرسل شيء إلى الخادم.
- **`fieldChanged` اختياري لكل حقل.** استدعه بعد ضبط حقل تريد سلوك شاشته (في العادة الدفتر والتوجيه والعميل والصنف والكمية والسعر)، بالترتيب الذي يملؤها به المستخدم.
- **`fieldChanged` يرفض ما ترفضه الشاشة، لا أكثر.** الحقل الذي ليس في تخطيط الشاشة، أو الذي لا حالة له، يعمل. وكذلك خلايا أسطر قليلة تعلّمها `fieldStates` (خلية `hidden` مثلًا)، لأن جدول الشاشة يسمح بها. فاحكم من `skipped` لا من `fieldStates`. والحالة التي يضبطها المنطق في رده هو تسري من الاستدعاء التالي.
- **استدعاء واحد في المرة.** استدعاءات المحرر لا تتداخل أبدًا: الاستدعاء الذي يأتي واستدعاء آخر يعمل ينتظره، وتعمل بترتيب إطلاقها أيًّا كانت أنواع كياناتها. وكل استدعاء يحتاج إلى السجل الذي أجاب به سابقه، فانتظر كل استدعاء قبل التالي. والأسئلة والتأكيدات التي يطرحها المنطق تُفتح كنوافذ نما نفسها فوق صفحتك، وينتظر الاستدعاء الإجابة؛ والاستدعاء الذي يأتي ونافذة كهذه مفتوحة يُرفض. ولا تستدعِ `nama.ui.toast` واستدعاء للمحرر ما زال يعمل: ذلك الإشعار يُحسب من `messages` الاستدعاء ولا يُعرض.
- **الشاشة الافتراضية.** يستخدم المحرر شاشة التعديل الافتراضية للكيان؛ ولا يُطبَّق العرض المخصص لوصلة قائمة ولا قالب قيمها الافتراضية.
- **غير متاح** للكيانين `DocumentTerm` و `ConfigEntry`.
- لا يُمنع الانتقال إلا للإجراء الذي يجيب فورًا. أما الإجراء الذي يجيب لاحقًا (إجراء طويل) ثم ينتقل، فينقل المستخدم فعلًا بعيدًا عن صفحتك.
- **السرعة.** الاستدعاء يكلّف ما تكلّفه الخطوة نفسها في الشاشة: طلب واحد أو أكثر إلى الخادم ومعه السجل كله، ولا يوجد استدعاء يجمع عدة خطوات. وسطر الصنف الواحد ثلاثة استدعاءات (`addLine` ثم الصنف ثم الكمية): نحو نصف ثانية على خادم غير مشغول، وأكثر من ثانية على خادم مشغول، ومعظمها ردود الخادم. واضبط الكمية بعد استدعاء الصنف لا قبله: منطق الصنف يعيد الكمية إلى الصفر. وفي مستند به مئات الأسطر، الخطوة التي تعيد حساب كل الأسطر (خصم المستند، حذف سطر) تستغرق ثوانيَ.
- **الشاشة التي يمسح فيها المستخدم الأصناف بسرعة** (نقطة بيع) يجب ألا تستدعي المحرر مع كل مسح أو ضغطة مفتاح. سعّر الأسطر بـ [`nama.lookups.itemPrices`](#aad-Snf-fy-stdaa-wHd)، واحتفظ بها في الصفحة، وابنِ المستند مرة واحدة عندما ينتهي المستخدم: بـ `nama.records.save` واحد إذا كانت حالات [حفظ فاتورة مبيعات من هذه الأسعار](#HfZ-ftwr-mbyaat-mn-hdhh-lsaar) تغطي المستند، وإلا فبحلقة المحرر التي في المثال أعلاه.

## صيغتا السجل

| | المختصرة | الكاملة |
|---|---|---|
| من يستخدمها | `nama.records` وواجهة REST والاستيراد | `nama.editor` |
| المرجع | كود مجرد: `customer: 'C-0001'` | كائن: `customer: {entityType, id, code, name1, name2, ...}` |
| المرجع الذي قد يشير إلى أكثر من نوع كيان (**مطبق على** في جدول الصلاحيات، و**المرجع** في وصلة القائمة) | كائن: `{entityType: 'User', code: 'admin'}`. والنص هناك **لا يُقرأ** ويبقى الحقل فارغًا: وصلة القائمة تُحفظ دون مرجعها، وتطبيق الويب [يُرفض](#lmn-lmdyry-lnZm) لأن في سطر صلاحياته **مطبق على** فارغًا | الكائن نفسه كأي مرجع؛ و `entityType` مطلوب عندما تضبطه |
| دفتر المستند وتوجيهه | يُقرآن بالشكل `'<entity type>$#<code>'`: مثل `book: 'SalesInvoice$#SINV'`. ويُحفظان بذلك الشكل أو بالكود المجرد | كائن، كأي مرجع |
| التاريخ | `'dd-MM-yyyy'`: مثل `'18-12-2026'` | `'yyyy-MM-dd 00:00:00.000'`: مثل `'2026-12-18 00:00:00.000'` |
| التاريخ مع الوقت | `'yyyy-MM-ddTHH:mm:ss.SSS'`: مثل `'2026-12-18T03:31:48.417'` | `'yyyy-MM-dd HH:mm:ss.SSS'`: مثل `'2026-12-18 03:31:48.417'` |
| الوقت | `'HH:mm'` أو `'HH:mm:ss'`: مثل `'19:30'` | الوقت في يوم 1 يناير 1970: `'1970-01-01 19:30:00.000'` |
| علامة الاختيار | `true` / `false` | `true` / `false` |
| الرقم | رقم JSON | رقم JSON |
| خيار من قائمة (enum) | معرّف الخيار كنص: `'Allow'`. وتسميته في شاشات نما: [`nama.lookups.optionLabels`](#namalookupsoptionLabels) | مثلها |
| المرفق | يُقرأ بالشكل `{id, fileName, size}`. ولضبطه: ما أعاده [`nama.files.upload`](#namaui-wlTbaa-wftH-lsjlt-wlmlft-wlmwfqt). ولحذفه: النص `'remove-attachment'` | `{attachmentInfo: {fileId, fileName, ...}, dataLength}`. ولضبطه: أسنِد إليه ما أعاده `nama.files.upload` |
| الحقل الذي لا قيمة له | غائب | غائب عن السجل الجديد: اكتب المفتاح بنفسك |
| من أين تأتي | يجوز أن تكتبها من الصفر | من `editor.load` أو `editor.newRecord` فقط |
| عند الحفظ | تُضبط الحقول المرسلة؛ والخادم يتحقق | يُحفظ السجل كله، بعد منطق الشاشة |

لتميّز بينهما انظر إلى أي حقل مرجع: النص يعني المختصرة، والكائن يعني الكاملة. والسجل المأخوذ من إحداهما لا يُمرَّر أبدًا إلى الأخرى. وللانتقال من قائمة إلى التعديل خذ الكود من السجل المختصر واستدعِ `nama.editor.load(type, code)`.

## nama.ui والطباعة وفتح السجلات والملفات والموافقات

كل هذه، ما عدا `nama.files`، تعمل داخل نما فقط.

```js
nama.ui.toast('Saved');                                              // type: 'success' (default), 'error', 'info', 'warning'
if (await nama.ui.confirm('Delete this line?', {yesNo: true})) { /* ... */ }
const customer = await nama.ui.pickRecord('Customer');               // {entityType, id, code, name1, name2}
const driver = await nama.ui.pickRecord('User', {value: current});   // the field opens showing the current record
if (driver !== undefined) filter.driver = driver;                    // undefined: cancelled, keep; null: emptied, clear
const day = await nama.ui.pickDate({value: '17-12-2026'});           // 'dd-MM-yyyy'
const note = await nama.ui.pickText({title: 'Note', label: 'Note', value: line.note});     // a text
const price = await nama.ui.pickNumber({title: 'Unit price', label: 'Price', value: 12.5}); // a number
nama.ui.busy(true); try { await work(); } finally { nama.ui.busy(false); }
```

- `toast` و `confirm` يعرضان نصًا عاديًا؛ والـ HTML في الرسالة يظهر كنص.
- رسالة `toast` من نوع `success` أو `info` تختفي بعد 4 ثوانٍ، و `warning` بعد 8. أما `error` فتبقى حتى يغلقها المستخدم. والضغط في أي مكان، حتى داخل صفحتك، يغلق الرسائل المفتوحة. ويظهر حتى 5 رسائل معًا.
- `confirm` تفتح والتركيز على **إلغاء** (أو **لا**)، وتتجاهل Enter في أول نصف ثانية، فلا يجيب عن السؤال زر Enter الذي يرسله قارئ الباركود.
- نوافذ `pick...` فيها حقل واحد مع **موافق** و **إلغاء**، والأربع تنتهي بالطريقة نفسها: **موافق** تعيد القيمة، و**موافق** والحقل فارغ تعيد `null` (المستخدم مسحه)، و**إلغاء** أو Esc أو زر الإغلاق تعيد `undefined` (أبقِ ما عندك). و `picked == null` صحيح في الحالتين الأخيرتين؛ و `picked === null` في الحقل الممسوح وحده. واستخدم `pickText` و `pickNumber` حيث كانت صفحة قديمة تستدعي `prompt()` الخاصة بالمتصفح: تلك ما زالت تُفتح، لكن كصندوق المتصفح نفسه، خارج لغة نما وألوانه.
- نوع الكيان في `pickRecord` هو اسم الكيان في [واجهة REST](/ar/integration/nama-erp-api#nZr-aam-aal-mtSfH-lwjh-lbrmjy-API-Browser) وفي عنوان شاشته (`Customer`، `SalesInvoice`، و `User` لمستخدم نما)، لا اسم الجدول. و `value` سجل كما أجاب به `pickRecord`، أو `{code}`.
- `busy` عدّاد: استدعِ `busy(false)` مرة لكل `busy(true)`. وما دامت نافذة من نما تنتظر المستخدم (`confirm`، نافذة `pick...`، سؤال أو تأكيد من `nama.editor`) يُرفع مؤشر الانتظار، ثم يعود عند إغلاق النافذة.

```js
await nama.openRecord('SalesInvoice', invoice.id);                           // over the page; {mode: 'navigate'} leaves the page
await nama.openRecord('Customer', 'C-0001');                                 // a code works too; an unknown code is a NamaError
await nama.openRecord('Customer');                                           // no id: the screen of a new record
await nama.openRecord('Customer', null, {mode: 'navigate'});                 // the same, leaving the page
await nama.openRecord('SalesInvoice', null, {defaults: {book: {code: 'SINV'}, customer: {code: 'C-0001'}, valueDate: '20-12-2026', remarks: 'From the portal'}});
link.onclick = () => nama.openRecord('Account', row.accountId, {mode: 'newTab'});              // another browser tab; the page stays
await nama.openRecord('VacationDocument', row.id, {onClose: () => loadList()});                // told when the user closes it
await nama.print({entityType: 'SalesInvoice', id: invoice.id, code: invoice.code});            // the form Nama chooses
await nama.print({entityType: 'SalesInvoice', code: 'SI-000123'}, 'SI-A4');  // a specific form: a Report Definition code or id
await nama.print({entityType: 'SalesInvoice', code: 'SI-000123'}, 'SI-A4', {format: 'PDF'});   // downloads the form as a file
await nama.print({entityType: 'SalesInvoice', code: 'SI-000123'}, null, {format: 'DOCX'});     // the form Nama chooses, as Word
```

- **`mode`** هو `dialog` (الافتراضي: شاشة السجل فوق الصفحة) أو `navigate` (تُغادَر الصفحة، والعودة إليها تحمّلها من جديد) أو `newTab` (شاشة السجل في تبويب آخر من المتصفح). استدعِ `newTab` مباشرة من نقرة المستخدم: بعد `await` قد يحجب المتصفح التبويب الجديد.
- **المعرّف أو الكود.** النص المكوّن من 32 رقمًا ست عشريًّا يُقرأ دائمًا على أنه معرّف: بشرطات كـ UUID (`ffff0001-885c-a91a-9100-0000ff47c99b`)، أو دون شرطات، أو مسبوقًا بـ `0x` كما يطبعه SQL Server. وأي نص آخر كود.
- **الوعد** يتحقق بمجرد طلب فتح الشاشة، لا عند إغلاقها. ومع `onClose` (في وضع `dialog`) تُستدعى الصفحة عندما يغلق المستخدم الشاشة، أيًّا كان ما فعله فيها: اقرأ بياناتك من جديد هناك. وليس لشاشة السجل عنوان يجوز للصفحة أن تبنيه؛ استخدم `openRecord`.
- **السجل الجديد** يُفتح على الشاشة الافتراضية للكيان بقيمها الافتراضية هي؛ ولا تُطبَّق شاشة وصلة قائمة. و `defaults` (للسجل الجديد فقط، وفي كل `mode`) قيم تكتبها الشاشة بعد ذلك في حقولها، بالترتيب المكتوب، وبعد كل قيمة يعمل منطق حقلها، كأن المستخدم كتبها. ويراها المستخدم ويستطيع تغييرها قبل الحفظ.
  - النص والرقم وعلامة الاختيار كما هي؛ والتاريخ بصيغة `'dd-MM-yyyy'`؛ والمرجع `{code: '...'}` أو كوده كنص.
  - المرجع الذي لا يوجد كوده يُظهر خطأ الشاشة ويبقى فارغًا. والمعرّف الذي ليس في الكيان يُتجاوز. ومع سجل موجود لا تُستخدم `defaults`.
  - معرّف الحقل أو القيمة التي فيها `--` أو `:=` أو `:@` تُرفض بخطأ `NamaError`، وكذلك المرجع الذي ليس فيه `code`.
  - للأسطر، أو للقيم التي يجب ألا يراها المستخدم أولًا، ابنِ المستند بـ [`nama.editor`](#namaeditor).

**`nama.openMobileScreen(screen)`** تفتح شاشة من شاشات تطبيق نما موبايل نفسه فوق الصفحة، بالمستخدم نفسه؛ وزر الرجوع في التطبيق يعود إلى الصفحة. استخدمها حيث تفعل شاشة التطبيق ما لا تفعله شاشة الويب، مثل تسجيل الحضور:

```html
<button onclick="nama.openMobileScreen('ElectronicAttendance').catch(e => nama.ui.toast(e.message, 'error'))">الحضور</button>
```

- `screen` أحد هذه الأكواد، بحالة الأحرف نفسها. ويلزم أن يكون موديول الشاشة في الترخيص، ولا يلزم أن تكون الشاشة في قائمة المستخدم.

| الشاشات | الأكواد |
|---|---|
| الأساسيات | `ApprovalCase` · `Notification` · `GeneralAnnouncement` · `Dashboard` · `Customer` · `Currency` · `Reports` · `Remark` · `DetailedRemark` · `MeetingRemark` · `FormDoc1` ... `FormDoc4` · `HomeShortcut` |
| الموظفون | `EmployeeInfo` · `ElectronicAttendance` · `ElectronicAttendanceHistory` · `SystemAttendanceHistory` · `VacationRequest` · `LeavePermissionReq` · `HRLoanRequest` · `SalaryDocument` · `MissionDocument` · `FiringDocument` · `WorkStartingDocument` · `ResidenceRenewReq` · `HOExitReEntryVisaReq` |
| علاقات العملاء والصيانة | `CRMVisit` · `CRMVisitHistory` · `CRMLead` · `CRMCall` · `CRMFollowUp` · `CRMQuestionair` · `MnVisit` · `MnMachine` · `MnOrder` · `MnNotice` |
| المبيعات والتوصيل | `SalesOrder` · `SalesInvoice` · `SalesQuotation` · `SalesQuotationRequest` · `SalesDocument` · `SalesReturn` · `InvItem` · `QueryItemDetails` · `UOM` · `Warehouse` · `Locator` · `DeliveryDocument` · `DeliveryOrders` · `PendingOrders` · `AssignDeliveryDocs` · `DLVDeliveryDocument` · `DLVDeliveryOrders` · `DriverTasksScreen` · `ElectronicReceiptVoucher` |
| المخازن | `ItemDetails` · `PurchaseInvoice` · `AllocationFile` · `StockTransfer` · `StockTransferRequest` · `IssueStockTransfer` · `ReceiptStockTransfer` · `StockIssue` · `StockReceipt` · `ElectronicStockTaking` · `WMSPicking` · `WMSPackaging` · `WMSStockReceipt` · `WMSPutAway` · `WMSInventoryInquiry` |
| مركز الخدمة | `SISalesOrder` · `SIReceipt` · `SIFinalDelivery` · `SIAllocation` |
| الجهاز والمستخدم | `QRScannerIntegrator` · `Settings` · `loginDimensions` · `changePassword` · `Help_Screen` |

- إجراءات القائمة، مثل تسجيل الخروج أو مسح بيانات التطبيق، ليست شاشات ولا يمكن استدعاؤها. وتطبيق الويب يُفتح داخل صفحة أخرى بـ [`nama.embedApp`](#SfH-dkhl-aanSr-HTML).
- الوعد يتحقق بمجرد فتح الشاشة، لا عند خروج المستخدم منها.
- تُرفض بخطأ `NamaError` في المتصفح، وفي إصدار من التطبيق أقدم من هذا الأمر، ومع كود غير معروف، وعندما لا يشمل الترخيص الشاشة.

`print` يطبع سجلًا **محفوظًا** كما يفعل زر الطباعة في الشاشة. أما التصميم الذي ترسمه الصفحة بنفسها (إيصال مثلًا) فتطبعه صفحة تطبيق الويب بـ `window.print()` الخاصة بالمتصفح مع تنسيقات للطباعة. وفي نما موبايل يُفتح النموذج المطبوع داخل التطبيق (انظر فقرة «الصفحة داخل نما» أدناه).

**`format`** ينزّل النموذج كملف بدلًا من فتح نافذة الطباعة، كما يفعل زر **طباعة متعددة** في الشاشة: `PDF` أو `DOCX` (Word) أو `XLSX` (Excel) أو `PPTX` (PowerPoint). وأي قيمة أخرى تُرفض. وتُنزَّل معه النماذج المرتبطة به. وتسري صلاحيات الطباعة للمستخدم وحد عدد مرات الطباعة، ويُحسب التنزيل مرة طباعة. وفي نقطة نهاية أو مسار كيان، ينشئ `nama.formFile` الملف نفسه لإرفاقه أو إرساله بالبريد (انظر [nama في كود الخادم](/ar/integration/nama-server-api-for-groovy)).

```js
// record.attachment of a compact record is {id, fileName, size}; in SQL the id is the attachment_id column
img.src = nama.files.url(item.attachment, {entityType: 'InvItem', purpose: 'thumbnail'});
```

`nama.files.url(file, {entityType, purpose})` يأخذ كائن المرفق من السجل، أو معرّفه كنص، ويعيد عنوان ملف مرفق ليوضع في `<img src>` أو `<a href>` أو `fetch`. و `purpose` هو `download` (الافتراضي) أو `preview` أو `thumbnail` أو `print`. ولا يغيّر أي منها مقاس الصورة: حيث لا يحتفظ نما بنسخة أصغر من الملف يعيد `thumbnail` و `preview` الملف كاملًا، فحدّد مقاس `<img>` في CSS وأضف `loading="lazy"` إلى القائمة الطويلة من الصور.

```js
const blob = await new Promise(done => canvas.toBlob(done, 'image/png'));      // or a File from <input type="file">
const file = await nama.files.upload(blob, {fileName: 'signature.png'});       // {uploadId, fileName, size}
await nama.records.save('Customer', {code: 'C-0001', attachment: file});
```

`nama.files.upload(file, {fileName})` يرسل `File` أو `Blob` إلى نما وينتهي إلى `{uploadId, fileName, size}`: وهي القيمة التي تُضبط في حقل مرفق. والـ `Blob` يحتاج إلى `fileName`؛ والـ `File` له اسمه. في `nama.records.save` مرّرها كما في المثال. وفي سجل `nama.editor` أسنِدها عند مسار الحقل (`record.attachment = file`) قبل `fieldChanged` أو `save`.

ولحفظ الملف من نقطة نهاية Groovy أرسل الكائن نفسه في جسم JSON، ومرّره إلى `nama.set` كما وصل:

```js
await nama.app.call('receive', {order: 'SO-0001', photo: file});
```

```groovy
nama.set(order, 'attachment', body.photo)
```

أما `nama.approvals.open` و `canDecide` و `isCandidate` و `showHistory`، و `nama.refreshWidget(element)`، فمشروحة بمثال كامل في [أزرار تنفّذ إجراءات على السجلات](/ar/platform/bi/bi-reference-more-widget-types#zrr-tnfWdh-jrt-aal-lsjlt).

## nama.gallery

[معرض الملفات](/ar/platform/documents-and-records/file-gallery) في سجل محفوظ، عبر [الواجهة البرمجية REST](/ar/integration/nama-erp-api). ويعمل أيضاً في الصفحة المفتوحة مباشرة.

```js
const gallery = await nama.gallery.list('Customer', 'C-0001');
// {entityType, recordId, readOnly, canAdd, canDelete, items: [{id, file: {id, fileName, size}, fileType, sortOrder, uploadedOn, uploadedBy}]}
gallery.items.forEach(item => addThumbnail(nama.files.url(item.file, {entityType: 'Customer', purpose: 'thumbnail'})));

await nama.gallery.add('Customer', 'C-0001', input.files[0]);                 // a File, a Blob, or an array of them
await nama.gallery.replace('Customer', 'C-0001', item, newFile);               // the file keeps its place
await nama.gallery.remove('Customer', 'C-0001', [item, otherItem]);
await nama.gallery.reorder('Customer', 'C-0001', [cover]);                     // cover first, the others keep their order
await nama.gallery.change('Customer', 'C-0001', {add: [...input.files], delete: [old], order: [cover]});
```

- **يُحفظ فوراً** دون حفظ السجل: فلا تعمل التحققات، ولا يأخذ السجل إصداراً جديداً، ويُضاف إلى سجل إجراءاته سطر واحد من نوع **تعديل معرض الملفات**، كما يفعل زر **حفظ** الخاص بالمعرض. و`change` يحفظ أجزاءه كلها معاً أو لا يحفظ أياً منها. وكل استدعاء ينتهي إلى المعرض كما صار بعده.
- **تُطبَّق صلاحيات المستخدم.** فـ `readOnly` و`canAdd` و`canDelete` تبيّن ما يحق للمستخدم فعله، فأخفِ ما سيرفضه الخادم. والرفض ينتهي إلى `NamaError` بالحالة 403، والسجل غير الموجود إلى 404.
- **الملف** إما `File` أو `Blob` (يُرفع أولاً، قبل أن يتغير أي شيء؛ والـ `Blob` يحتاج إلى اسم، فارفعه بـ `nama.files.upload(blob, {fileName})` ومرّر النتيجة)، أو ما أعاده `nama.files.upload`، أو `{url, fileName}` لعنوان عام يُنزّل الخادم الملف منه.
- **ملف المعرض** يُحدَّد بالعنصر الذي أعاده `list` أو بمعرّفه `id`. ونزّله بـ `item.file` لا بـ `item`: فـ `item.id` يحدد الملف داخل المعرض، و`item.file.id` هو مرفقه.
- **`order`** يذكر الملفات التي تريد نقلها فقط. فالملفات غير المذكورة تحتفظ بترتيبها بعدها، والملفات المضافة تأتي في الآخر.

## كتابة عنصر HTML

العنصر سجل **عنصر اللوحة** من نوع HTML (**إدارة النظام ← لوحات ← عنصر اللوحة**). ومحتواه في **HTML Arabic** و **HTML English**؛ ويرى كل مستخدم ما يخص لغته. وكلاهما قالب يُشغَّل على صفوف استعلام العنصر؛ وصيغة القالب، وأسماء الأعمدة المحجوزة، ومثال كامل في [HTML](/ar/platform/bi/bi-reference-more-widget-types#HTML). وما يهم السكربتات:

- القالب الذي يحتوي JavaScript أو CSS يبدأ بـ `<useCSSFriendlyBrackets/>` ويكتب أعمدته بالشكل `%{column}%`، لأن `{ }` ستُقرأ عمودًا لولا ذلك. وكل أوامر القالب الأخرى تأخذ الأقواس نفسها (`%{loop()}%`، `%{shortlinks}%`). وعلامة النسبة المئوية بعد عمود تُكتب مرتين: `+%{growth}%%` يعرض `+12.5%`.
- الزر الذي يفتح سجلًا جديدًا يستدعي `nama.openRecord('<entity type>')`. والرابط الذي يكتبه أمر القالب `creator` (سجل جديد بقيم مملوءة) يحتاج إلى `%{shortlinks}%` قبله ليُفتح داخل الواجهة الجديدة.
- مع **HTMLOpenInIFrame** = `false` يوضع الـ HTML مباشرة في صفحة اللوحة، بجوار كل العناصر الأخرى، وتعمل سكربتاته من جديد في كل مرة يُرسم فيها العنصر. فغلّف كل سكربت بـ `(() => { ... })();`، واعثر على عناصرك انطلاقًا من `document.currentScript` لا بمعرّف `id`، وابدأ أسماء أصناف CSS ببادئة تخصك. ومع `true` يكون العنصر صفحة مستقلة في إطار، وهذا يناسب صفحة كاملة بتنسيقاتها.
- العنصر ليست له نقاط نهاية على الخادم: قراءة `nama.app` في عنصر ترمي خطأ. وبياناته تأتي من استعلامه ومن `nama.records` و `nama.lookups`. وإذا احتاج إلى SQL خاص به غير استعلام العنصر، أو إلى منطق على الخادم، فاجعله تطبيق ويب و[اعرضه في عنصر](#SfH-tTbyq-wyb-aal-lwH).

```html
<useCSSFriendlyBrackets/>
<div class="acme-stock" data-item="%{itemCode}%">
  <b>%{itemCode}%</b> <span class="acme-stock-qty">...</span>
</div>
<script>
  (() => {
    const box = document.currentScript.previousElementSibling;
    const qty = box.querySelector('.acme-stock-qty');
    nama.records.listSystemTable('ItemDimensionsQty', {
      criteria: 'dimensions.item.code,Equal,' + box.dataset.item + ',AND;',
      groupBy: ['dimensions.item'], fields: ['data.netWithReservation']
    }).then(page => {
      qty.textContent = page.records.length ? page.records[0].data.netWithReservation : 0;
    }).catch(e => { qty.textContent = e.message; });
  })();
</script>
```

### صفحة تطبيق ويب على لوحة

استعمل عنصرًا نوعه **تطبيق ويب**: اختر التطبيق في **تطبيق الويب**، ولصفحة غير ملف البداية اكتب مسارها في **صفحة داخل تطبيق الويب** (`board.html?station=B1`). ولا تحتاج إلى HTML ولا إلى استعلام ([عنصر تطبيق ويب](/ar/platform/bi/bi-reference-more-widget-types#tTbyq-wyb-Web-App)). وتحصل الصفحة على `nama` خاص بها، مربوط بذلك التطبيق، كما في التطبيق المفتوح من القائمة، وتبقى محمّلة عند تحديث اللوحة أو تغيير فلاترها.

#### فلاتر اللوحة

`nama.dashboard` موجود فقط في صفحة يعرضها عنصر تطبيق ويب، وهو `null` في غير ذلك.

| العضو | القيمة |
|---|---|
| `nama.dashboard.filters` | القيم الحالية بكود الفلتر: كل فلاتر اللوحة، ومعها القيم الافتراضية، ثم مدخلات العنصر نفسه بمعرّفاتها. والفلتر الذي لا قيمة له لا يظهر |
| `nama.dashboard.onFiltersChange(listener)` | يستدعي `listener(filters)` بكل القيم كلما تغيرت إحداها. ويعيد دالة توقفه |

```js
function load(filters) {
  const period = filters.PERIOD;                       // {from: '01-12-2026', to: '31-12-2026'} or undefined
  return nama.app.call('sales', {from: period?.from, to: period?.to, branch: filters.BRANCH?.code});
}
load(nama.dashboard?.filters ?? {});                   // also works when the app is opened from the menu
nama.dashboard?.onFiltersChange(load);
```

| الفلتر | قيمته |
|---|---|
| نص أو اختيار أو رقم أو علامة صح | كما هي |
| تاريخ | `'dd-MM-yyyy'` |
| فترة | `{from, to}`، كل منهما `'dd-MM-yyyy'`، والطرف المفتوح `null`. والفترة مثل «هذا الشهر» تصل بتاريخيها |
| مرجع | `{entityType, id, code, name1, name2}` |
| فلتر يقبل عدة قيم | مصفوفة مما سبق |
| ضغط المستخدم نقطة في مخطط ليس لها قيمة | `null`: المطلوب هو السجلات التي بلا قيمة |

تأتي القيم من متصفح المستخدم، فعلى نقطة النهاية في الخادم أن تتحقق منها مثل أي مدخل آخر.

#### صفحة داخل عنصر HTML

استعمل `nama.embedApp` حين تكون الصفحة مع HTML آخر في العنصر نفسه. `nama.embedApp(container, appCode, path?)` يضع صفحة من تطبيق ويب في إطار داخل `container` ويعيد الإطار. وتحصل الصفحة على `nama` خاص بها، مربوط بذلك التطبيق: `nama.app.call` و `nama.openRecord` واللغة والمظهر تعمل كما في التطبيق المفتوح من القائمة. والعنصر كله (ويكفي استعلامًا له `select 1 x`؛ و **HTMLOpenInIFrame** = `false`):

```html
<useCSSFriendlyBrackets/>
<div style="height:100%"></div>
<script>nama.embedApp(document.currentScript.previousElementSibling, 'SALES', 'board.html?station=B1');</script>
```

- `path` مسار داخل التطبيق، بمعاملاته؛ وبدونه يُفتح ملف البداية. والمسار الذي يخرج من التطبيق يرمي خطأ.
- الصفحة تملأ العنصر من الحافة إلى الحافة، ولا تظهر أزرار التصدير في العنصر.
- تُحمَّل الصفحة من جديد في كل مرة يُرسم فيها العنصر: تحديث اللوحة أو العنصر، وتغيّر المظهر، والعودة إلى اللوحة أو إلى تبويبها. واستدعاء `embedApp` مرة أخرى على الحاوية نفسها يستبدل الصفحة.
- في عنصر فيه **HTMLOpenInIFrame** = `true` استدعِ `window.parent.nama.embedApp(...)` وأعطِ `html` و `body` والحاوية ارتفاع 100%.

**مدخلات اللوحة.** ليس لهذه الصفحة `nama.dashboard`. ولتمرير المدخلات إليها أعطِ العنصر المدخلات نفسها، وأعدها أعمدةً في استعلامه، وابنِ المسار منها:

```html
<useCSSFriendlyBrackets/>
<div style="height:100%" data-date="%{d}%" data-user="%{u}%"></div>
<script>
  (() => {
    const box = document.currentScript.previousElementSibling;
    const query = new URLSearchParams({date: box.dataset.date});
    if (box.dataset.user) query.set('user', box.dataset.user);
    nama.embedApp(box, 'SALES', 'board.html?' + query);
  })();
</script>
```

واستعلام العنصر هو `select format(cast({date} as date), 'dd-MM-yyyy') d, isnull({user}, '') u`. واللوحة تسأل عن مدخلاتها عند فتحها، وتُحمَّل الصفحة بما أدخله المستخدم.

**التطبيق تبويبًا أو صفحة رئيسية.** أنشئ لوحة فيها هذا العنصر وحده على كل صفوفها وأعمدتها وفعّل **إخفاء شريط أدوات اللوحة**. ثم أضفها تبويبًا في لوحة ذات تبويبات، أو اخترها لوحة الصفحة الرئيسية للمستخدم أو لملف صلاحياته ([كيف يصل المستخدم إلى اللوحة](/ar/platform/bi/bi-menu-licence-and-access#kyf-ySl-lmstkhdm-l-llwH)).

### عناصر اللوحات داخل تطبيق ويب

`nama.dashboards.showWidget(container, widgetCode, options?)` يعرض عنصر لوحة داخل عنصر من صفحة التطبيق، بلا إطار. ويبدو العنصر ويعمل كما على اللوحة: الضغط عليه يفلتر، وتفتح قوائمه وتصديره وتفاصيله. ويعمل في صفحة تطبيق ويب مفتوح داخل نما.

```html
<div style="display:flex; gap:12px">
  <div id="chart" style="flex:1; height:320px"></div>
  <div id="list" style="flex:1; height:320px"></div>
</div>
<script type="module">
  const chart = await nama.dashboards.showWidget(document.getElementById('chart'), 'SALES-BY-MONTH', {group: 'sales', filters: {PERIOD: 'ThisMonth'}});
  await nama.dashboards.showWidget(document.getElementById('list'), 'SALES-LIST', {group: 'sales'});
  chart.onFiltersChange(filters => document.title = filters.BRANCH?.name1 ?? 'All branches');
</script>
```

- `widgetCode` هو كود سجل **عنصر اللوحة**.
- `options.group`: عناصر الصفحة التي لها اسم المجموعة نفسه تشترك في الفلاتر، كما على لوحة واحدة. وبدون مجموعة يحتفظ العنصر بفلاتره وحده.
- `options.filters`: القيم التي يبدأ بها.
- **أعطِ الحاوية ارتفاعًا.** فالعنصر يملؤها.
- استدعاؤه مرة أخرى على الحاوية نفسها يستبدل العنصر. وإزالة الحاوية من الصفحة تزيل العنصر.

ويعيد كائنًا:

| العضو | ما يفعله |
|---|---|
| `filters` | القيم الحالية لفلاتر المجموعة بكود الفلتر، ومعها القيم الافتراضية. والفلتر الذي لا قيمة له لا يظهر. والقيم هي نفسها في [فلاتر اللوحة](#fltr-llwH) |
| `setFilters({CODE: value})` | يضبط الفلاتر التي تذكرها، ويترك غيرها، ويحمّل عناصر المجموعة من جديد. و `null` يمسح الفلتر، فإن كانت له قيمة افتراضية عاد إليها |
| `onFiltersChange(listener)` | يستدعي `listener(filters)` كلما تغيرت قيمة، من المستخدم أو من الصفحة. ويعيد دالة توقفه |
| `refresh()` | يحمّل البيانات من جديد. ولا يحدث ذلك من نفسه للعنصر المفرد: ليس له داخل التطبيق فترة تحديث |
| `remove()` | يزيله من الصفحة |

اكتب القيمة في `setFilters` بالصورة التي تعطيها `filters`. ويمكنك أيضًا كتابة صورتين مختصرتين: المرجع `{code: 'B1'}`، والفترة باسمها (`'ThisMonth'` أو `'PreviousMonth'` أو `'Last30'`).

ويُرفض `showWidget` بخطأ `NamaError` في هذه الحالات:

- لا يوجد عنصر بهذا الكود؛
- لا يحق للمستخدم عرض العنصر. وتسري صلاحيات العرض كما على اللوحة؛
- نوع العنصر **تطبيق ويب**. استعمل `nama.embedApp` لعرض تطبيق.

**التنسيق.** لا يصل CSS الصفحة إلى العنصر، ولا يصل CSS نما إلى الصفحة. ويأخذ العنصر مظهر المستخدم والوضع الداكن واللغة.

**CSP.** التطبيق الذي له **Content Security Policy** يجب أن يسمح بـ `'unsafe-inline'` في `style-src` وبـ `'self'` في `font-src`.

**عناصر HTML.** عنصر **HTML** الذي فيه سكربت يحتاج **HTMLOpenInIFrame** = `true` ليعمل داخل تطبيق. وبدونه يعمل السكربت لكنه لا يجد أي جزء من العنصر. أما عنصر HTML بلا سكربت فيعمل في الحالتين.

### لوحات كاملة داخل تطبيق ويب

`nama.dashboards.show(container, dashboardCode, options?)` يعرض لوحة كاملة بالطريقة نفسها، ومعها شريط الفلاتر والتبويبات والتصدير وفترات التحديث.

```html
<div id="sales" style="height:700px"></div>
<script type="module">
  const sales = await nama.dashboards.show(document.getElementById('sales'), 'SALES', {filters: {PERIOD: 'ThisMonth'}});
  sales.onFiltersChange(filters => document.title = filters.BRANCH?.name1 ?? 'All branches');
</script>
```

ينطبق هنا كل ما في [عناصر اللوحات داخل تطبيق ويب](#aanSr-llwHt-dkhl-tTbyq-wyb): الخيارات، والكائن الذي يعيده، وارتفاع الحاوية، والتنسيق، و CSP، وعناصر HTML. والفروق هي:

- `dashboardCode` هو كود سجل **اللوحة**. ويُرفض `show` إذا لم توجد لوحة بهذا الكود أو لم يكن للمستخدم حق عرضها. ولا تظهر العناصر التي لا يحق له عرضها.
- اللوحة والعناصر المفردة التي لها `group` نفسه يفلتر بعضها بعضًا. ويعرض شريط اللوحة عندئذ فلاتر المجموعة كلها.
- لعرض اللوحة بلا شريط فعّل **إخفاء شريط أدوات اللوحة** في سجلها. وتبقى تبويبات اللوحة ذات التبويبات.
- لا يمكن للمستخدم من هناك طي العناصر ولا اختيار تصميم ولا فتح سجلات اللوحة.
- عنصر **تطبيق ويب** الذي يعرض التطبيق نفسه تظهر مكانه رسالة، لأن التطبيق سيفتح داخل نفسه بلا نهاية.

## تطبيق الويب: السجل وملفاته

تطبيق الويب سجل واحد (**إدارة النظام ← لوحات ← تطبيق ويب**). و**كوده** هو عنوان التطبيق، فلا يجوز أن يكون `_sdk` ولا أن يحتوي على `/` أو `\` أو `?` أو `#`.

::: warning احفظ المصادر في نظام لإدارة الإصدارات
لا يحتفظ نما بإصدارات لتطبيق الويب: الحفظ أو الرفع يستبدل ملفاته، ولا يمكن استرجاع محتواها القديم من نما. مستودع التطبيق (git على GitHub، أو أي نظام آخر لإدارة الإصدارات يفضّله المستخدم) هو تاريخه الوحيد ونسخته الاحتياطية.

- **تطبيق جديد:** أنشئ مجلده داخل مستودع. وإن لم يكن لدى المستخدم مستودع فاقترح عليه إنشاءه، واعرض تشغيل `git init`.
- **تطبيق موجود على الخادم فقط:** نزّله أولًا بـ `<prefix>DownloadWebAppZip`، وفكّ ضغطه في مستودع وسجّله (commit) كما هو، ثم عدّله.
- **كل تغيير:** نفّذه في المستودع، وسجّله (commit)، ثم ارفعه إلى نما. لا تغيّر ملفًا على الخادم وحده أبدًا.
:::

| الحقل | المعنى |
|---|---|
| **ملف البداية** | الصفحة التي تُقدَّم على `apps/<code>/`. والافتراضي `index.html` |
| **توجيه المسارات غير المعروفة إلى ملف البداية** | لتطبيقات الصفحة الواحدة؛ انظر [المسارات غير المعروفة](#lmsrt-Gyr-lmaarwf-wtTbyqt-lSfH-lwHd) |
| **ملء الشاشة** | إخفاء رأس نما وقائمته الجانبية ما دام التطبيق مفتوحًا |
| **الملفات** | سطر لكل ملف: **المسار**، ومعه **المحتوى النصي** أو **الملف المرفق**. أما **نوع المحتوى** و **حجم الملف (بايت)** و **بصمة SHA-256** فيملؤها النظام |
| **الصلاحيات (التحكم في الوصول)** | من يحق له فتح التطبيق؛ انظر [الأمان](#lmn-lmdyry-lnZm) |
| **سياسة أمان المحتوى (CSP)** | اختيارية، في تبويب خاص بها؛ انظر [التخزين المؤقت و CSP](#ltkhzyn-lmwqt-w-CSP) |

لا يُقدَّم التطبيق إلا بعد حفظ سجله؛ والمسودة لا تُقدَّم. وزر **تجربة التطبيق** في الشاشة يفتح التطبيق المحفوظ داخل نما (`#/apps/<code>`) في تبويب جديد بالمتصفح؛ وما دام السجل جديدًا أو فيه تغييرات غير محفوظة تظهر الرسالة «لا يمكن تنفيذ الأمر قبل حفظ التغيرات» (*Cannot perform action before saving changes*).

### هيكل المشروع

```text
index.html              the entry file
css/app.css
js/app.js
img/logo.png
server/top-items.sql    endpoint "top-items"
server/orders/new.groovy  endpoint "orders/new"
```

- المسار نسبي، و `/` بين المجلدات: لا `/` في البداية، ولا `\`، ولا جزء فارغ، ولا جزء `.` أو `..`.
- الجزء الأول لا يكون `_meta` ولا `api` (بأي حالة أحرف): هذان الاسمان للخادم.
- المسارات لا تتكرر مهما اختلفت حالة الأحرف: لا يجتمع `js/App.js` و `js/app.js`. ومع ذلك يجب أن يستخدم الطلب المسار كما هو محفوظ تمامًا، بحالة أحرفه.
- الملفات تحت `server/` لا تُرسل أبدًا إلى المتصفح: طلب أحدها يُجاب بالرمز 404. وهي تعمل ك[نقاط نهاية على الخادم](#nqT-lnhy-aal-lkhdm). وملف البداية لا يكون تحت `server/`.
- الملف لا يكون فارغًا.
- نوع المحتوى يحدده الامتداد: `html` و `htm` و `css` و `js` و `mjs` و `json` و `map` و `svg` و `png` و `jpg` و `jpeg` و `gif` و `webp` و `ico` و `woff` و `woff2` و `ttf` و `otf` و `txt` و `md` و `csv` و `xml` و `wasm` و `pdf` و `mp3` و `mp4` و `webm`. وأي امتداد آخر يُقدَّم بالنوع `application/octet-stream`.

داخل التطبيق اربط كل شيء بروابط نسبية (`css/app.css` و `img/logo.png`). وتُقدَّم الملفات بـ `GET` و `HEAD` فقط (وأي أسلوب آخر يُجاب بالرمز 405)، للمستخدمين المسجَّل دخولهم الذين يسمح لهم جدول الصلاحيات: 401 لمن لم يسجّل دخوله، و 403 إذا رفض الجدول، و 404 لتطبيق غير معروف، أو تطبيق لم يُحفظ قط، أو ملف غير معروف.

تطبيق في أبسط صوره:

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Top items</title>
  <script src="../_sdk/nama.js"></script>
  <link rel="stylesheet" href="css/app.css">
</head>
<body>
  <ul id="list"></ul>
  <script>
    document.documentElement.lang = nama.lang;
    document.documentElement.dir = nama.dir;
    // server/top-items.sql of this app selects the columns itemCode and quantity
    nama.app.call('top-items', {fromDate: '01-12-2026'}).then(rows => {
      for (const row of rows) {
        const li = document.createElement('li');
        li.textContent = row.itemCode + ' - ' + row.quantity;      // textContent, never innerHTML with data
        document.getElementById('list').appendChild(li);
      }
    }).catch(e => nama.hosted ? nama.ui.toast(e.message, 'error') : alert(e.message));
  </script>
</body>
</html>
```

### المسارات غير المعروفة وتطبيقات الصفحة الواحدة

مع تفعيل **توجيه المسارات غير المعروفة إلى ملف البداية**، الطلب لمسار ليس ملفًا من ملفات التطبيق **وليس له امتداد ملف** (`apps/SALES/orders/15`) يُجاب بملف البداية، فيستطيع موجّه في المتصفح أن يقرأ المسار. أما المسار الغائب الذي له امتداد (`apps/SALES/js/old.js`) فيبقى 404.

ملف البداية يُقدَّم عندها على عناوين بأي عمق. ولكي تبقى روابطه النسبية صحيحة هناك، يضيف الخادم `<base href=".../apps/<code>/">` بعد `<head>` مباشرة كلما أجاب مسارًا داخليًا بملف البداية: فيُحسب `../_sdk/nama.js` و `css/app.css` وكل رابط نسبي آخر من جذر التطبيق، تمامًا كما عند `apps/SALES/`. اكتب الصفحة كالمعتاد؛ لا حاجة إلى شيء فيها. ويترتب على `<base>` أمران:

- ملف البداية الذي فيه وسم `<base>` خاص به يُرسل كما هو: وعندها ضبط روابطه النسبية عليك.
- عند مسار داخلي، الرابط النسبي يُحسب من جذر التطبيق لا من العنوان الظاهر: `<a href="#top">` يقود إلى `apps/SALES/#top`. ابنِ روابط الصفحة الداخلية في الموجّه، أو باستخدام `location.pathname`.

**التوجيه بالـ hash أو بنص الاستعلام** (`apps/SALES/#/orders/15` أو `apps/SALES/?order=15`) لا يحتاج إلى العلامة ولا إلى `<base>`: عنوان الصفحة لا يتغير عمقه أبدًا. والرابط من نما يمرّر مدخلات الاستعلام: `#/apps/SALES?order=15`.

داخل نما يُمرَّر العنوان في اتجاه واحد: `#/apps/SALES/orders/15?x=1` يفتح الصفحة عند `apps/SALES/orders/15?x=1`، وزرّا الرجوع والتقدم في المتصفح ينتقلان بين هذه الروابط. أما التنقل الذي تقوم به الصفحة بنفسها فلا يُكتب في عنوان نما، فإعادة التحميل تعود إلى آخر عنوان فتحه نما.

### التخزين المؤقت و CSP

- ملف البداية يُعاد التحقق منه في كل تحميل، فتظهر النسخة الجديدة من التطبيق فورًا.
- وكل ملف آخر يُعاد التحقق منه في كل تحميل كذلك (يرسل المتصفح البصمة التي عنده ويتلقى ردًّا قصيرًا «لم يتغير»). وهذا صحيح دون أي عمل منك.
- ولتجنّب حتى ذلك الطلب، أضف بصمة SHA-256 للملف إلى رابطه: `js/app.js?v=<sha256>`. الرابط الذي تساوي فيه `v` بصمة الملف الحالية يحتفظ به المتصفح سنة؛ وأي `v` أخرى تُعامل كأنها غير موجودة. والبصمة هي `sha256` التي تعيدها عمليات الملفات.
- ردود نقاط النهاية لا تُخزَّن مؤقتًا أبدًا.
- **الضغط.** الملف النصي في التطبيق (HTML والسكربتات والتنسيقات و JSON و SVG و XML) والرد النصي لنقطة نهاية يُرسلان مضغوطين بـ gzip إذا بلغا 2048 بايتًا أو أكثر وقبِل المستدعي gzip، وكل متصفح يقبله. ولا يتغير شيء في الصفحة: المتصفح يفكّهما. وخارج المتصفح اطلبه (`curl --compressed`). أما الصور والخطوط والأرشيفات فتُرسل كما هي مخزَّنة.
- **سياسة أمان المحتوى (CSP)**: إذا مُلئت أُرسل نصها في الترويسة `Content-Security-Policy` مع كل ملف HTML في التطبيق. ويجب أن تسمح بكل ما تستخدمه الصفحة: `'self'` لملفات التطبيق وللمكتبة، وكل مضيف CDN، والسكربتات المضمّنة إن كان في الصفحة شيء منها.

### الصفحة داخل نما

داخل نما تعمل الصفحة في إطار بعنوان نما نفسه، دون sandbox. ويترتب على ذلك:

- **الروابط.** الرابط الذي يخرج من التطبيق يأخذ `target="_blank"` ويُفتح في تبويب متصفح جديد. ولا تستخدم أبدًا `target="_top"` ولا `target="_parent"`: يستبدلان نما نفسه. وسجل نما يُفتح بـ `nama.openRecord`. ورابط `tel:` أو `mailto:` يعمل كما في أي صفحة: المتصفح يسلّمه إلى برنامج الهاتف أو البريد في الجهاز، وتبقى الصفحة ونما كما هما. ويفعل نما موبايل الشيء نفسه مع روابط `tel:` و `mailto:` و `sms:` و `geo:` و `whatsapp:` و `https://wa.me/...`، في تطبيقات الويب وفي عناصر HTML؛ أما إصدارات التطبيق حتى 3.1.59 (198) على أندرويد فتعرض `ERR_UNKNOWN_URL_SCHEME` بدل الصفحة.
- **الطباعة والتنزيل.** في المتصفح `window.print()` تطبع صفحة التطبيق، والملف الذي تبنيه الصفحة (عنوان Blob مع `<a download>`) يُنزَّل، كما في أي صفحة.
- **الطباعة والتنزيل في نما موبايل.** يفتح التطبيق الملف داخله بجلسة المستخدم نفسها عند استدعاء `nama.print`، أو فتح رابط PDF لتقرير (`runreport.rpt`)، أو رابط من `nama.files.url`. ملف PDF يُفتح في عارض فيه زر للطباعة وزر للمشاركة، وأي نوع آخر يُفتح في البرنامج المخصص له على الجهاز. وإذا رفض الخادم الطلب يعرض التطبيق رسالته. ولا تحتاج الصفحة إلى كود خاص: استدعِ `nama.print` كما في المتصفح.
- **التخزين.** `localStorage` و `sessionStorage` يعملان. وهما مخزن واحد لنما نفسه ولكل تطبيق ويب ولكل عنصر HTML على الخادم: ابدأ كل مفتاح بكود التطبيق (`SALES:draft`) ولا تمسح المخزن كله أبدًا.
- **المؤقتات وعمر الصفحة.** تعيش الصفحة ما دام المستخدم عليها. وعندما ينتقل المستخدم إلى شاشة أخرى في نما يُزال الإطار بمؤقتاته وبكل ما في ذاكرته؛ والعودة تحمّل الصفحة من جديد. فالـ `setInterval` الذي يحدّث البيانات لا يحتاج إلى تنظيف، وما يجب أن يبقى يوضع في التخزين أو على الخادم.
- **الخطوط وملفات التنسيق.** اجعل الخطوط ملفات في التطبيق (`fonts/brand.woff2` مع `@font-face`): فلا تطلب الصفحة أي خادم آخر. وملف التنسيق من مضيف آخر لا يمكن دائمًا أن يحمل بصمة `integrity` (خدمة الخطوط تجيب كل متصفح بجواب مختلف)؛ وإذا كان للتطبيق CSP فسمِّ ذلك المضيف في `style-src` و `font-src`.

## نقاط النهاية على الخادم

تستدعي صفحة تطبيق الويب نقاط نهايتها بـ `nama.app.call(name, body)`:

- الاسم `name` يشغّل `server/<name>.sql` إن وُجد ذلك الملف، وإلا `server/<name>.groovy`، وإلا رُفض الاستدعاء بالرمز 404.
- الاسم حروف وأرقام و `-` و `_`، و `/` بين المجلدات (`orders/new` ← `server/orders/new.groovy`). لا نقاط ولا مسافات. والأسماء حساسة لحالة الأحرف.
- الاستدعاء `POST` لا غير: أي أسلوب آخر يُجاب بالرمز 405. وكل ما تحتاج إليه نقطة النهاية يوضع في الجسم: المكتبة لا تستطيع إضافة نص استعلام إلى العنوان.
- جدول صلاحيات التطبيق يُفحص في كل استدعاء. وجسم الطلب 20 ميجابايت على الأكثر (والرمز 413 لما زاد).
- `call` ينتهي إلى الـ JSON بعد قراءته، أو إلى نص للرد النصي، أو إلى `Blob` لأي شيء آخر. و `nama.app.request(name, body)` ينتهي إلى `{data, status, truncated, headers}`.
- الرد الذي رمزه 400 أو أعلى يُرفض بخطأ `NamaError` يحمل `status` ونص الخادم بلغة المستخدم.

**خارج الصفحة** (سكربت، أو `curl`، أو اختبار) نقطة النهاية نفسها هي `POST <عنوان نما>/apps/<code>/api/<name>`، مع كوكي جلسة مستخدم مسجَّل دخوله، و `Content-Type: application/json`، وجسم JSON. والصفحة لا تستخدم هذا العنوان أبدًا: تستدعي `nama.app.call`.

```bash
curl -s -X POST "https://your-server/erp/apps/SALES/api/top-items" \
  -H "Cookie: JSESSIONID=..." -H "Content-Type: application/json" -d '{"fromDate": "01-12-2026"}'
```

والرد هو رد نقطة النهاية نفسه، دون غلاف: لنقطة نهاية SQL مصفوفة JSON من الصفوف، بالرمز 200. والرفض يجيب بـ `{"error": "<text>", "errors": [...]}` مع رمزه: 401 دون جلسة، و 403 إذا رفض جدول الصلاحيات المستخدم، و 404 لتطبيق أو نقطة نهاية غير معروفين، و 405 لأسلوب غير `POST`، و 409 إذا طرح حفظٌ في نقطة نهاية Groovy سؤالًا.

### نقاط نهاية SQL

الملف `server/<name>.sql` يحمل **جملة `SELECT` واحدة للقراءة فقط** لـ SQL Server، فيها مواضع معاملات `{...}`. وجسم الاستدعاء كائن JSON واحد؛ ومفاتيحه هي المعاملات.

```sql
-- server/sales-by-customer.sql
select top (20) c.code customerCode, c.name1 customerName1, c.name2 customerName2,
       count(*) invoices, sum(i.netValue) netValue
from SalesInvoice i
join Customer c on c.id = i.customer_id
where i.commitedBefore = 1
  and {[xBetween],i.valueDate,fromDate,toDate}
  and {xIN,c.code,customers}
  and {x=,i.branch_id,loginBranchId}
  and ({legalEntityNotUsedInSecurity} = 1 or {xIN,i.legalEntity_id,accessibleLegalEntityIds})
group by c.code, c.name1, c.name2
order by netValue desc
```

```js
const rows = await nama.app.call('sales-by-customer', {fromDate: '01-12-2026', toDate: '31-12-2026', customers: ['C-0001', 'C-0002']});
// [{customerCode: 'C-0001', customerName1: '...', customerName2: '...', invoices: 12, netValue: 48250.5}, ...]
```

أسماء الجداول والأعمدة هي أسماء قاعدة البيانات نفسها: أداة MCP المسماة `<prefix>GetEntitySchema` تسردها لأي كيان.

**مواضع المعاملات**

| الشكل | يصير | إذا غاب المعامل أو كان `null` |
|---|---|---|
| `{name}` | قيمة واحدة مربوطة | يُربط `NULL`، فالشرط `col = {name}` لا يطابق شيئًا |
| `col in ({name})` مع مصفوفة | `col in (?,?,?)` | **المصفوفة الفارغة تُرفض** (400): استخدم `xIN` |
| `{xIN,col,name}` | `col in (?,?,?)`؛ وتصلح القيمة المفردة أيضًا | لا تصفية (`1 = 1`)، وكذلك للمصفوفة الفارغة |
| `{x=,col,name}`، ومثله `x<>` و `x>` و `x>=` و `x<` و `x<=` | `col = ?` | لا تصفية. والنص الفارغ `""` قيمة، لا «غياب» |
| `{[xBetween],col,from,to}` | `col >= ? and col <= ?` | يسقط كل طرف تغيب قيمته أو تكون `null` أو `""`؛ وإذا غاب الطرفان: لا تصفية |
| `{xBetween,col,from,to}` | `col > ? and col < ?` | الشيء نفسه. و `[` و `]` يجعلان ذلك الطرف شاملًا: `{[xBetween,...}` و `{xBetween],...}` |

- المعامل الذي يسمّيه الـ SQL ولا يرسله الجسم قيمته `NULL`.
- يجوز استخدام المعامل أكثر من مرة.
- في شكلَي `xIN` و `x=` يجوز أن يكون العمود تعبيرًا فيه فواصل؛ واسم المعامل هو ما يلي آخر فاصلة. وفي أشكال `xBetween` لا يجوز أن يحتوي العمود على فاصلة.
- **كل `{` في الملف تبدأ موضع معامل**، حتى داخل نص حرفي أو تعليق. لا تكتب الأقواس المعقوفة لأي غرض آخر.
- الشكل `{!name}` (لصق نص في الجملة) مرفوض: الملف الذي يحتوي على `{!` يفشل في كل استدعاء.
- القيم تُربط دائمًا ولا تُلصق في الجملة أبدًا، فلا تستطيع قيمة أن تغيّر الاستعلام.

**الجسم**

- فارغ، أو كائن JSON واحد يُرسل بالنوع `application/json` (والمكتبة تفعل ذلك). والمصفوفة أو النص أو الرقم كجسم كامل مرفوض (400).
- القيمة نص، أو رقم، أو `true`، أو `false`، أو `null`، أو مصفوفة من هذه. والكائن المتداخل مرفوض.

| قيمة JSON | تُربط كـ |
|---|---|
| رقم دون كسر | عدد صحيح |
| رقم بكسر | عدد عشري دقيق |
| `true` / `false` | Bit |
| نص على شكل معرّف: 32 رقمًا ست عشريًا، أو `0x` + 32 رقمًا ست عشريًا، أو UUID بشرطات | معرّف سجل. فالمعرّف الآتي من صف SQL أو من `nama.records` أو من `nama.ui.pickRecord` يُرسل كما هو |
| نص على شكل تاريخ: `dd-MM-yyyy` (ما يعيده `nama.ui.pickDate`) أو `yyyy-MM-dd` | تاريخ |
| نص على شكل تاريخ ووقت: `yyyy-MM-dd HH:mm[:ss[.fff]]` أو `yyyy-MM-ddTHH:mm[:ss[.fff]]` أو `dd-MM-yyyy HH:mm[:ss]` | تاريخ ووقت، بتوقيت الخادم المحلي |
| تاريخ ووقت بمنطقة زمنية: `2026-12-17T10:20:30.000Z` (ما يعيده `toISOString()` في JavaScript) | تاريخ ووقت محوَّل إلى المنطقة الزمنية للخادم |
| أي نص آخر | نص |

والنص الذي يأتي على أحد تلك الأشكال تمامًا لا يمكن إرساله كنص (الكود المكوّن من 32 رقمًا ست عشريًا يُربط كمعرّف). لتلك الحالة استخدم نقطة نهاية Groovy.

**معاملات الجلسة.** يملؤها الخادم في كل استدعاء، ولا تستطيع الصفحة إرسالها ولا تغييرها: مفتاح الجسم الذي يحمل أحد هذه الأسماء تحل محله قيمة الخادم، وأي مفتاح آخر في الجسم يبدأ بـ `login` أو `currentReplicationSite` يُرفض (400). وبهذا يقيّد الاستعلام نفسه بـ«فرعي» على نحو لا تستطيع الصفحة تزويره.

- المستخدم: `loginUserId` و `loginUserCode` و `loginUserName1` و `loginUserName2` و `loginEmployeeId`.
- لكل محدد دخول `<Dim>` من `LegalEntity` و `Sector` و `Branch` و `Department` و `AnalysisSet`:
  - `login<Dim>Id` و `login<Dim>Code` و `login<Dim>AltCode` و `login<Dim>Name1` و `login<Dim>Name2`: المحدد الذي اختاره المستخدم عند الدخول أو بعده في نافذة المحددات (`nama.loginDimensions()`). وكلها `NULL` إذا لم يختر المستخدم شيئًا، فالشرط `{x=,i.branch_id,loginBranchId}` لا يصفّي شيئًا لذلك المستخدم؛
  - `accessible<Dim>Ids`: قائمة المعرّفات التي تصفّي بها اللوحات والتقارير. استخدمها مع التالي؛
  - `<dim>NotUsedInSecurity` (`legalEntityNotUsedInSecurity` و `branchNotUsedInSecurity` ...): قيمته `1` إذا كان هذا المستخدم يرى سجلات كل قيم المحدد، كما في قوائم نما نفسها: المحدد غير مستخدم في الصلاحيات، أو دخل المستخدم دون محدد أو بمحدد عام. و**الشرط الذي يعرض ما تعرضه قوائم نما** هو `({branchNotUsedInSecurity} = 1 or {xIN,i.branch_id,accessibleBranchIds})`. أما القائمة وحدها فتخفي سجلات عن المستخدم الذي دخل بمحدد عام؛
  - `public<Dim>Id`: معرّف القيمة العامة لذلك المحدد.
- اللغة: `loginLanguage` و `originalLoginLanguage`.
- ويملأ الخادم كذلك الأسماء التالية، فلا تستخدمها أبدًا لمعاملات من عندك: `guiServerURL` و `externalServerURL` و `currentGUIURL`.

وهي الأسماء التي تستخدمها التقارير: [مدخلات النظام الجاهزة](/ar/platform/reports/reports-namarep-reference#mdkhlt-lnZm-ljhz).

**الرد** مصفوفة JSON، كائن لكل صف، والمفاتيح بترتيب الأعمدة. وإذا لم تكن هناك صفوف: `[]`.

| قيمة SQL | JSON |
|---|---|
| `NULL` | `null` (المفتاح موجود دائمًا) |
| معرّف (`binary(16)`) | نص: 32 رقمًا ست عشريًا بأحرف كبيرة |
| `date` | `"yyyy-MM-dd"` |
| `datetime` | `"yyyy-MM-dd HH:mm:ss"`، بتوقيت الخادم المحلي |
| `numeric` و `decimal` و `money` | رقم، دون أصفار زائدة في آخره |
| `int` و `bigint` و `float` | رقم |
| `bit` | `true` / `false` |
| نص | نص |

أعطِ كل تعبير اسمًا مستعارًا: المفتاح هو الاسم المستعار كما كُتب. والعمود الذي لا اسم له يصير `column<position>`، والاسم المكرر يأخذ `_2` و `_3`.

**قائمة داخل الصف.** الاستعلام الفرعي الذي ينتهي بـ `FOR JSON PATH` مقبول عمودًا: `(select l.code, l.netValue from ... for json path) lines`. وتصل قيمته **نصًّا**، و `null` إذا لم يكن للاستعلام الفرعي صفوف: اقرأها بـ `JSON.parse(row.lines || '[]')`. والقيم داخل ذلك النص يكتبها SQL Server، لا الجدول أعلاه: فالنوع `date` يصير `"2026-04-22"` والنوع `decimal` يحتفظ بخاناته العشرية (`19061.0000000000`).

**الحدود**

- **للقراءة فقط.** يجب أن يكون الملف جملة `SELECT` واحدة بالضبط (ولا بأس بـ CTE و `UNION` والاستعلامات الفرعية). وكل ما عدا ذلك مرفوض: `INSERT` و `UPDATE` و `DELETE` و `MERGE` و DDL و `EXEC` و `SET` و `DECLARE` وعدة جمل و `SELECT ... INTO` و `OPENQUERY` و `OPENROWSET`. وكذلك الجملة التي لا يستطيع الفاحص قراءتها (الرمز 500، *Could not parse the SQL statement, rewrite it as a plain SELECT*): استخدم `STRING_AGG` لا `FOR XML PATH`. وتعمل الجملة فوق ذلك في معاملة يُتراجع عنها دائمًا.
- **الصفوف.** 10000 صف على الأكثر. والنتيجة الأطول تُقطع، ويجيب `nama.app.request(...)` بـ `truncated: true`. وإعداد الخادم `webapp.sql.max.rows` في `nama.properties` يغيّر الحد.
- **الوقت.** يُوقَف الاستعلام بعد عدد الثواني المكتوب في حقل الإعدادات العامة [أقصى مدة بالثواني لتنفيذ استعلام اللوحات](/ar/platform/global-config/global-config-performance)، أو بعد 60 ثانية إذا كان ذلك الحقل فارغًا. ويُرفض الاستدعاء عندها بالرمز 500 و[رسالة](#rsyl-qd-tZhr-lk) تذكر الحد. والحد لكل استدعاء.
- **المعاملات.** يقبل SQL Server 2100 قيمة مربوطة على الأكثر في الجملة؛ أبقِ القوائم دون ذلك بكثير.
- **الحجم.** ليس للرد حد حجم خاص به، ويُرسل [مضغوطًا](#ltkhzyn-lmwqt-w-CSP). والاستعلام الذي يعيد عشرات الميجابايتات هو الذي يصطدم بحد الوقت.
- **ابقَ داخل الثلاثة.** صفِّ على الخادم بالمعاملات (فترة تواريخ، فرع، سجلات المستخدم نفسه) ليقرأ الاستدعاء الواحد ما يعرضه عرض واحد؛ واقرأ التاريخ الطويل على أجزاء، [بضعة استدعاءات معًا](#m-tshtrk-fyh-kl-stdaat-nama)، كل منها داخل الحدود.
- **الأمان.** نقطة نهاية SQL تقرأ الجداول مباشرة: صلاحيات الكيانات وصلاحيات الحقول ومحددات السجلات **لا** تسري. صفِّ بمعاملات الجلسة بنفسك، وانظر [الأمان](#lmn-lmdyry-lnZm).

### نقاط نهاية Groovy

الملف `server/<name>.groovy` يحمل class ينفّذ `WebAppEndpoint`. وهو Groovy على الخادم له ما ل[مسار كيان Groovy](/entity-flows/core/EAGroovyAction) من قدرة: استخدمه عندما يجب أن تكتب نقطة النهاية، أو تستدعي منطق نما نفسه، أو تعيد شيئًا لا تستطيعه جملة `SELECT`. وهي تقرأ السجلات وتحفظها بالكائن `nama`: انظر [واجهة خادم نما لـ Groovy](/ar/integration/nama-server-api-for-groovy).

```groovy
class Hello implements WebAppEndpoint {
    Object handle(WebAppRequest req) {
        def body = req.json()                       // a Map for {"name": "..."}; null for an empty body
        if (!body?.name) {
            req.response.status(400)
            return [error: 'name is required']
        }
        return [message: "Hello ${body.name}", user: req.user().code]
    }
}
```

```js
const answer = await nama.app.call('hello', {name: 'Sara'});      // {message: 'Hello Sara', user: '...'}
```

وإذا ضبطت نقطة النهاية رمزًا يساوي 400 أو أعلى رُفض الاستدعاء في الصفحة: ورسالة `NamaError` هي المفتاح `error` أو `message` في رد JSON، أو نص الرد النصي. فالاستدعاء `nama.app.call('hello', {})` يُرفض بالرمز 400 وبالرسالة `name is required`.

- أي اسم للـ class. ويجوز أن توجد classes مساعدة في الملف نفسه؛ ويعمل أول class ينفّذ `WebAppEndpoint`. والملف الذي ليس فيه class كهذا يفشل.
- كل استدعاء يعالجه كائن جديد. لا تحتفظ بحالة في حقول أو في متغيرات static.
- لا تحتاج `WebAppEndpoint` و `WebAppRequest` و `nama` إلى import. والسجلات تُقرأ وتُحفظ وتُحذف بالكائن [`nama`](/ar/integration/nama-server-api-for-groovy)، وهو ثابت عبر إصدارات نما؛ أما classes خادم نما الأخرى فقد تتغير في أي إصدار.
- الجسم قد يكون أي شيء: `nama.app.call` يرسل الكائن أو المصفوفة كـ JSON، والنص أو `Blob` أو `FormData` أو `ArrayBuffer` كما هو.

| `WebAppRequest` | يعيد |
|---|---|
| `req.json()` | الجسم مقروءًا كـ JSON: `Map` أو `List` أو قيمة مفردة؛ و `null` للجسم الفارغ. والأرقام ذات الكسر `BigDecimal`. والـ JSON غير الصحيح يُجاب بالرمز 400 |
| `req.text()` | الجسم كنص UTF-8 (`""` إذا لم يكن هناك جسم) |
| `req.bytes()` | الجسم الخام |
| `req.query('name')` | قيمة المدخل `?name=` في عنوان الطلب، أو `null`. والاستدعاء الآتي عبر `nama.app` ليس فيه إلا محددات الدخول (`leg` و `sc` و `br` و `dep` و `an`): اقرأها بـ `nama.branch` وأخواتها بدلًا من ذلك |
| `req.header('Name')` | ترويسة من الطلب، أو `null`. والـ cookies و `Authorization` وترويسات مفاتيح API لا تُمرَّر أبدًا إلى نقطة النهاية |
| `req.method()` و `req.contentType()` | أسلوب الطلب ونوع محتواه |
| `req.user()` | المستخدم المسجَّل دخوله |
| `req.response` | `.status(int)` و `.contentType(String)` و `.header(name, value)`، وتُكتب متسلسلة |

| القيمة المعادة | الرد |
|---|---|
| `null` | الرمز 204، دون جسم |
| نص | `text/plain`، الرمز 200 |
| `byte[]` | `application/octet-stream`، الرمز 200 |
| أي شيء آخر (Map، List، رقم، boolean) | JSON، الرمز 200 |

الرمز ونوع المحتوى هما هذان الافتراضيان ما لم يضبطهما `req.response`. وفي الـ JSON يكون المعرّف نص UUID بشرطات وأحرف صغيرة، والتاريخ `"yyyy-MM-dd"`، والتاريخ مع الوقت `"yyyy-MM-dd HH:mm:ss"`، والكيان أو المرجع يصير `{entityType, id, code, name1, name2}`، أي مرجعًا لا السجل نفسه. ومجموعة حقول من السجل (`order.money`، أو سطر) تصير كائنًا بحقولها هي، ومراجعها كما سبق، والمرفق `{id, fileName, size}`. ولإعادة بيانات سجل ابنِ Map بالحقول التي تحتاج إليها الصفحة، أو استخدم [`nama.toMap`](/ar/integration/nama-server-api-for-groovy#bqy-lstdaat).

**المعاملة والأخطاء**

- الاستدعاء كله يعمل بحساب المستخدم المستدعي في **معاملة واحدة**. العودة الطبيعية **تثبّت** التغييرات، حتى بعد `req.response.status(400)`. و**رمي استثناء يتراجع عن كل شيء.** فلرفض طلب بعد أن كتبت شيئًا، استدعِ `nama.fail('message')` (400) أو `nama.fail('message', 403)` / `404`: فهو يتراجع ويجيب بنصك.
- أي استثناء آخر يُجاب بالرمز 500 وبالنص «فشل تنفيذ نقطة نهاية تطبيق الويب {0}: {1}» (*Web app endpoint {0} failed: {1}*)، حيث `{0}` هو `<app>/<name>` و `{1}` رسالة الاستثناء. والفشل الذي يثيره كود نما نفسه، كحفظ مرفوض، يُجاب بالرمز 400 برسائله هو بلغة المستخدم.
- الحفظ الذي يصادف قاعدة تحقق من نوع **تأكيد** يُجاب بالرمز **409** والسؤال رسالته: تسأل الصفحة المستخدم وتستدعي مرة أخرى، فتحفظ نقطة النهاية بـ `nama.save(record, [confirmed: true])`. انظر [الحفظ والموافقات والأسئلة](/ar/integration/nama-server-api-for-groovy#lHfZ-wlmwfqt-wlsyl).
- الملف الذي لا يُترجَم يُجاب بالرمز 500 وبنص المترجم وأرقام الأسطر.
- الكود غير محصور في صندوق: يستطيع كل ما يستطيعه الخادم. انظر [الأمان](#lmn-lmdyry-lnZm).

## النشر

انشر من مستودع التطبيق، كما تقول قواعد إدارة الإصدارات في [تطبيق الويب: السجل وملفاته](#tTbyq-lwyb-lsjl-wmlfth): النشر معناه أن تجعل ملفات التطبيق على الخادم مساوية للمجلد المسجَّل في المستودع.

الطريقتان التاليتان تعملان بحساب المستخدم المستدعي وتحت صلاحيات الكيان **تطبيق ويب**، والاستدعاء يغيّر كل ما طُلب منه أو لا يغيّر شيئًا.

### بأدوات MCP

تُضاف الأدوات إلى [تعريف أداة ذكاء اصطناعي](/ar/modules/ai/ai-tool-definitions) بزره **إضافة أدوات التقارير (Add Report Tools)**، وتصل إلى العميل عبر [خادم MCP لنظام نما](/ar/modules/ai/ai-mcp-server). و `<prefix>` هي بادئة التعريف نفسه.

| الأداة | ما تفعله |
|---|---|
| `<prefix>ListWebApps` | التطبيقات التي يحق لك عرضها: الكود والاسمان وملف البداية وعدد الملفات |
| `<prefix>ListWebAppFiles(app)` | كل ملف: `path` و `contentType` و `size` و `sha256` و `binary` |
| `<prefix>GetWebAppFile(app, path, offset?, maxChars?, download?)` | محتوى ملف نصي (على أجزاء للملف الطويل)، أو رابط تنزيل يعمل مرة واحدة للملف الثنائي |
| `<prefix>PutWebAppFiles(app, files, createIfMissing?, name1?, name2?)` | تنشئ الملفات المرسلة أو تستبدلها؛ وتبقى الملفات الأخرى. كل ملف `{path, text}` أو `{path, base64}` أو `{path, uploadId}`، ومعه `expectedSha256` اختياريًا |
| `<prefix>EditWebAppFile(app, path, oldText, newText, expectedSha256?)` | تستبدل قطعة نص واحدة في ملف نصي. ويجب أن يظهر `oldText` مرة واحدة بالضبط |
| `<prefix>DeleteWebAppFiles(app, paths)` | تحذف ملفات |
| `<prefix>UploadWebAppZip(app, uploadId أو zipBase64, createIfMissing?)` | تستبدل **كل** ملفات التطبيق بمحتوى ملف zip |
| `<prefix>DownloadWebAppZip(app)` | رابط تنزيل يعمل مرة واحدة للتطبيق كله كملف zip |
| `<prefix>GetHtmlWidget(code)` | أسماء عنصر HTML وعناوينه واستعلامه و **HTML Arabic** و **HTML English** ومدخلاته وإعداد الإطار |
| `<prefix>PutHtmlWidget(code, htmlArabic?, htmlEnglish?, dataSource?, openInIFrame?, chartTitle?, englishChartTitle?)` | تغيّر ما يُمرَّر فقط؛ وكل قيمة تستبدل الحقل كله. ويجب أن يكون العنصر موجودًا ومن نوع HTML |

الملف الثنائي (صورة، خط) يُرسل كـ `base64`. وللملف الكبير، أو ملف zip، احصل على رابط بـ `<prefix>PrepareAttachmentUpload`، وارفع الملف إليه، ومرّر رمزه في `uploadId`. وروابط التنزيل تعمل مرة واحدة ولدقائق قليلة.

**التحذيرات.** قد تحمل إجابة الرفع (`PutWebAppFiles` و `EditWebAppFile` و `UploadWebAppZip`، والعمليات نفسها عبر HTTP) قائمة نصوص باسم `warnings`. والملفات تُحفظ في كل الأحوال. والفحص يعتمد على شكل النص فقد يخطئ: أصلح كل نقطة، أو اشرح للمستخدم لماذا هي صحيحة كما هي.

| التحذير عن | ما العمل |
|---|---|
| لا يوجد سطر **سماح** في جدول التحكم في الوصول | أي مستخدم يمكنه فتح التطبيق. اسأل المستخدم من يحق له فتحه، واطلب منه إضافة السطور من شاشة السجل |
| مفتاح سري أو كلمة مرور في ملف | احذفه من الكود، واطلب من المستخدم إلغاءه: فهو محفوظ الآن في التطبيق وفي نسخه الاحتياطية |
| استعلام على مستندات بلا شرط على صلاحيات المستخدم | أضف شرط [معاملات الجلسة](#nqT-nhy-SQL) |
| استعلام على مستندات لا يفحص `commitedBefore` | أضف `commitedBefore = 1`، وإلا حُسبت المسودات التي لم تُحفظ |
| أجزاء داخلية من نما في نقطة نهاية Groovy | استخدم [الكائن `nama`](/ar/integration/nama-server-api-for-groovy) إذا كان يؤدي الغرض نفسه |
| `nama.save` بدون `confirmed` | اسأل المستخدم عند الرمز 409، ثم استدعِ مرة أخرى مع `confirmed: true` |

فحص الملفات يشمل ملفات هذا الرفع فقط؛ أما جدول التحكم في الوصول فيُفحص كل مرة.

**دورة الدفع**

1. `ListWebAppFiles`: سجّل `sha256` لكل ملف.
2. قارنها بـ SHA-256 لكل ملف محلي. أرسل الملفات المختلفة فقط، في استدعاء `PutWebAppFiles` واحد، ولكل منها `expectedSha256` بالقيمة التي من الخطوة 1 (ونص فارغ `""` للملف الذي يجب ألا يكون موجودًا بعد).
3. `DeleteWebAppFiles` للمسارات التي لم تعد موجودة محليًا.
4. إذا رُفض الاستدعاء بالرسالة «الملف {0} تم تعديله بواسطة مستخدم آخر بعد آخر قراءة لك، ولم يتم حفظ أي شيء» فقد غيّر أحدهم ذلك الملف في هذه الأثناء: عد إلى الخطوة 1 وادمج.

الدفع الأول لتطبيق جديد يمرّر `createIfMissing: true` ويجب أن يتضمن ملف البداية. وبعد الدفع يحصل تحميل الصفحة التالي على الملفات الجديدة؛ ولا شيء يحتاج إلى إعادة تشغيل. والأدوات ترفض ما ترفضه عمليات REST: انظر [القواعد](#aabr-REST) أدناه.

ولتعديل عنصر: `GetHtmlWidget`، ثم التعديل، ثم `PutHtmlWidget`، ثم افحص النتيجة بـ `<prefix>RunDashboardWidget`. والعنصر الجديد يُنشأ أولًا كسجل **عنصر اللوحة**.

### عبر REST

العمليات نفسها لمن يؤلّف دون أدوات MCP، ولسكربت أو لمهمة CI. وكل عملية استدعاء واحد:

```http
POST /erp/rest/v1/webapps/{operation}
Content-Type: application/json
```

**المصادقة** هي مصادقة واجهة REST، بأحد شكليها: ترويسة `X-API-Key` ([المصادقة بمفتاح الواجهة البرمجية](/ar/integration/nama-erp-api#1-lmSdq-bmftH-lwjh-lbrmjy-API-Key-mwS-bh)؛ والمفتاح مكانه أسرار آلة البناء، لا صفحة أبدًا)، أو ملف تعريف الارتباط (cookie) لجلسة مستخدم مسجَّل دخوله دون مفتاح ([المصادقة بالجلسة](/ar/integration/nama-erp-api#2-lmSdq-bljls)).

| `{operation}` | جسم الطلب | الرد |
|---|---|---|
| `listApps` | `{}` | `{"apps": [{"code", "name1", "name2", "entryFile", "fileCount"}]}`: التطبيقات المحفوظة التي يحق لك عرضها |
| `listFiles` | `{"app"}` | `{"app", "files": [{"path", "contentType", "size", "sha256", "binary"}]}` |
| `getFile` | `{"app", "path"}` | `{"path", "contentType", "size", "sha256"}` ومعها `"text"` أو، للملف الثنائي، `"base64"` |
| `putFiles` | `{"app", "files": [{"path", "text" أو "base64", "expectedSha256"}], "createIfMissing", "name1", "name2"}` | `{"files": [{"path", "size", "sha256"}]}`: الملفات المكتوبة. والملفات غير المذكورة تبقى كما هي |
| `editFile` | `{"app", "path", "oldText", "newText", "expectedSha256"}` | `{"path", "size", "sha256"}`. ويجب أن يظهر `oldText` مرة واحدة بالضبط في الملف النصي المحفوظ |
| `deleteFiles` | `{"app", "paths": [...]}` | `{"deleted": [...]}`؛ والمسار غير الموجود يُتجاوز |
| `uploadZip` | `{"app", "zipBase64", "createIfMissing", "name1", "name2"}` | `{"files": [...]}` كما في `listFiles`؛ تستبدل **كل** الملفات بمحتوى الـ zip |
| `downloadZip` | `{"app"}` | `{"fileName", "zipBase64"}` |

دفع كامل لملفين إلى تطبيق جديد. الملف `push.json`:

```json
{
  "app": "SALES",
  "createIfMissing": true,
  "name1": "لوحة المبيعات",
  "name2": "Sales board",
  "files": [
    {"path": "index.html", "text": "<!DOCTYPE html>\n<html>...</html>\n", "expectedSha256": ""},
    {"path": "img/logo.png", "base64": "iVBORw0KGgoAAAANSUhEUg..."}
  ]
}
```

```bash
curl -s -X POST "https://your-server/erp/rest/v1/webapps/putFiles" \
  -H "X-API-Key: $NAMA_API_KEY" -H "Content-Type: application/json" \
  --data-binary @push.json
```

والرد، بالرمز 200:

```json
{
  "files": [
    {"path": "index.html", "size": 1240, "sha256": "5f0c1d6b9a3e47c28d1f0b6a7e9c4d3528a1b6c7d8e9f0a1b2c3d4e5f6a7b8c9"},
    {"path": "img/logo.png", "size": 5312, "sha256": "c3a1f0e9d8b7a6f5e4d3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1"}
  ]
}
```

الاستدعاء المرفوض يُجاب ب[كائن الفشل](/ar/integration/nama-erp-api#SyG-stjb-lkhT) الخاص بواجهة REST ولا يتغير شيء:

| الرمز | متى |
|---|---|
| 400 | الطلب غير صحيح: انظر القواعد أدناه |
| 401 | لا تسجيل دخول، أو مفتاح API مرفوض |
| 403 | صلاحيات المستخدم على الكيان **تطبيق ويب** لا تشمل العملية |
| 404 | لا يوجد تطبيق بذلك الكود (و `createIfMissing` ليست `true`)، أو `getFile` أو `editFile` يسمّي ملفًا ليس في التطبيق |
| 405 و 415 | الأسلوب ليس `POST`؛ نوع المحتوى ليس `application/json` |

**القواعد**

- **`sha256`** هي SHA-256 لبايتات الملف بأرقام ست عشرية صغيرة؛ وللملف النصي: لبايتات UTF-8 للنص `text` المرسل. وهي تساوي SHA-256 لملفك المحلي.
- **`expectedSha256`** اختياري لكل ملف. إذا أُعطي لم يُكتب الملف إلا إذا ساوته بصمته المحفوظة؛ و `""` تعني «هذا الملف يجب ألا يكون موجودًا بعد». وملف واحد لا يطابق يرفض الاستدعاء كله: لا يُحفظ شيء.
- **التطبيق الجديد** يحتاج إلى `createIfMissing: true`، ويجب أن يتضمن دفعه الأول ملف البداية (`index.html`). و `name1` الاسم العربي و `name2` الاسم الإنجليزي؛ ولا يُستخدمان إلا إذا أنشأ الاستدعاء التطبيق. والافتراضي لـ `name1` هو الكود، ولـ `name2` هو `name1`.
- **المحتوى.** لكل ملف واحد فقط من `text` و `base64`. و `putFiles` ترفض الملف الفارغ؛ و `uploadZip` تترك الملفات الفارغة وتسردها في `skippedEmptyFiles`.
- **حالة الأحرف.** المسار الذي يختلف عن مسار محفوظ في حالة الأحرف فقط يستبدل ذلك الملف ويعيد تسميته بالكتابة الجديدة: والعنوان القديم يُجاب بعدها بالرمز 404.
- **ملف البداية** لا يمكن حذفه.
- **ملف الـ zip** لا يتجاوز 300 ميجابايت بعد فك ضغطه، ومسار واحد غير صحيح فيه يرفض الرفع كله.
- تطبيق الويب الذي يغطيه تعريف موافقة يرفض كل عملية تغيّره.

### الحقول الأخرى ووصلة القائمة والعناصر عبر REST

كل ما عدا ذلك حفظ سجل عادي في [واجهة REST](/ar/integration/nama-erp-api): `POST /erp/rest/v1/<EntityType>/save` بالجسم `{"<EntityType>": [{...}]}`، وبالمصادقة نفسها، وبالحقول التي تقصد ضبطها فقط. وأشكال القيم في [صيغتا السجل](#SyGt-lsjl). ولأي معرّف حقل آخر أو قيمة خيار، اقرأ سجلًا موجودًا (`GET /erp/rest/v1/<EntityType>/findByIdOrCode?idOrCode=<code>`)، أو اسأل متصفح الواجهة البرمجية أو أداتَي MCP المسماتين `<prefix>DescribeFields` و `<prefix>GetEnumValues` ([خادم MCP لنظام نما](/ar/modules/ai/ai-mcp-server)).

**سجل تطبيق الويب.** `entryFile`، و `spaFallback` (**توجيه المسارات غير المعروفة إلى ملف البداية**)، و `fullScreen`، و `contentSecurityPolicy`، وجدول الصلاحيات `accessControl`. والأسطر المرسلة تحل محل الجدول كله؛ والملفات لا تُمس:

```json
{"WebApp": [{"code": "SALES", "accessControl": [
  {"applicableFor": {"entityType": "SecurityProfile", "code": "SALES-TEAM"}, "allowDisallow": "Allow"},
  {"applicableFor": {"entityType": "User", "code": "admin"}, "allowDisallow": "Allow"}
]}]}
```

- `applicableFor` كائن؛ و `entityType` فيه هو `User` أو `SecurityProfile` أو `MasterGroup` (مجموعة مستخدمين). وإذا كُتب نصًّا (`"User$#admin"`) لم يُقرأ، وبقي السطر دون **مطبق على**، ورُفض الحفظ.
- `allowDisallow` هو `Allow` أو `Prevent`.
- لقراءة الجدول سمِّ أعمدته: `responseFields=code,accessControl.applicableFor,accessControl.allowDisallow`. وتسمية الجدول وحده (`responseFields=accessControl`) تجيب بكائنات داخلية.

**وصلة في القائمة.** عنصر واحد من **تعريف قائمة**، يُرسل مع الترويسة `addToCurrentLines: true` لتبقى بقية عناصر القائمة:

```json
{"MenuDefinition": [{"code": "01", "items": [
  {"code": "SalesBoard", "groupCode": "SubDashBoards", "name1": "لوحة المبيعات", "name2": "Sales board",
   "target": {"type": "WebApp", "targetRecord": {"entityType": "WebApp", "code": "SALES"}, "link": "board.html?station=SAND"}}
]}]}
```

`code` هو كود العنصر نفسه، فريد في القائمة؛ و `groupCode` كود مجموعة موجودة في تلك القائمة (سطر من `groups`)؛ و `link` اختياري (انظر [فتح تطبيق الويب](#aanSr-HTML-m-tTbyq-wyb)). ويرى المستخدم الوصلة عند الدخول التالي.

- العنصر المرسل مع `addToCurrentLines: true` عنصر جديد دائمًا: وإذا كان `code` فيه لعنصر موجود في القائمة رُفض الحفظ («الكود {0} مكرر»).
- لتعديل عنصر واحد أو حذفه احفظ **دون** تلك الترويسة وأرسل جدول `items` كله بالمعرّفات، كما في [أسطر سجل محفوظ](#namarecords): اقرأ `responseFields=code,items.id,items.code`، وأرسل `{"id": "..."}` وحده لكل عنصر يبقى، والمعرّف مع الحقول المعدَّلة للعنصر المراد تعديله، واترك العنصر المراد حذفه. ومجموعات القائمة لا تُمَس.

**عنصر HTML.** سجل **عنصر اللوحة** من النوع `HTML`:

```json
{"DashBoardWidget": [{"code": "SALES-BOARD", "name1": "لوحة المبيعات", "name2": "Sales board", "type": "HTML",
  "dataSource": "select 1 x",
  "htmlArabic": "<useCSSFriendlyBrackets/>...", "htmlEnglish": "<useCSSFriendlyBrackets/>...",
  "params": [{"parameterName": "HTMLOpenInIFrame", "parameter": "false"}]}]}
```

- `dataSource` (الاستعلام) مطلوب، حتى لو لم يستخدم القالب أي عمود.
- لتغيير عنصر موجود أرسل `code` ومعه `htmlArabic` أو `htmlEnglish` أو `dataSource` فقط. واترك `params`: إرساله يحل محل كل أسطر جدول Parameters.
- عنصر **قائمة البطاقات (Card Menu)** هو `"type": "CardMenu"` مع `cardMenus`: أسطر من `{name1, name2, color, target}`، ويُكتب `target` فيها كما في وصلة القائمة (`{"type": "NewRecord", "targetEntity": "Customer"}`، `{"type": "WebApp", "targetRecord": {...}, "link": "..."}`).
- مدخلات العنصر هي أسطر `inputs` فيه: `{"paramId": "date", "paramType": "Date", "defaultValue": "$today()", "required": true, "arTitle": "التاريخ", "enTitle": "Date"}`، وللسجل `{"paramId": "user", "paramType": "Reference", "referencedEntityType": "User", "sourceProperty": "code", "arTitle": "المستخدم", "enTitle": "User"}`.
- يوضع العنصر على **لوحة** بسطر من `charts` فيها: `{"element": "SALES-BOARD", "rowNumber": 1, "columnNumber": 1, "heightInRows": 4, "widthInColumns": 8}`.
- معرّفات أخرى في **اللوحة**: `hideDashboardToolbar` (**إخفاء شريط أدوات اللوحة**، `true` / `false`)، وللوحة ذات التبويبات `"kind": "Tabbed"` مع سطر من `subDashboards` لكل تبويب: `{"subDashboard": "SALES-APP", "arTitle": "المبيعات", "enTitle": "Sales"}`.
- لوحة الصفحة الرئيسية للمستخدم هي `settings.dashBoard` في سجل **المستخدم**: `{"User": [{"code": "U-01", "settings": {"dashBoard": "SALES-APP"}}]}`.

## الأمان لمديري النظام

**من يحق له فتح التطبيق.** يقرر ذلك جدول **الصلاحيات (التحكم في الوصول)** في تطبيق الويب، ولا شيء غيره: لا استثناء لمديري النظام، فقائمة السماح التي لا تذكر مدير النظام تمنعه هو أيضًا. كل سطر فيه **مطبق على** (مستخدم، أو ملف صلاحيات، أو مجموعة مستخدمين) و **سماح - منع** (**سماح** أو **منع**). والسطر الذي ليس فيه **مطبق على** يُرفض عند حفظ التطبيق، من الشاشة ومن REST على السواء، فلا يبدو الجدول قائمة سماح وهو يُدخل الجميع.

- يحسم القرارَ أول سطر ينطبق على المستخدم، ويُبحث عنه بهذا الترتيب: سطر المستخدم نفسه، ثم سطر ملف صلاحيات المستخدم، ثم سطر مجموعة المستخدم.
- وإذا لم ينطبق أي سطر: الجدول الفارغ، أو الجدول الذي كل أسطره **منع**، يُدخل المستخدم. والجدول الذي فيه **سطر سماح واحد على الأقل قائمة سماح**: يُمنع كل من ليس له سطر مطابق.
- الجدول يحرس كل ما يقدّمه التطبيق: ملفاته ومعلوماته وكل استدعاء لنقطة نهاية. والمستخدم الذي لا يحق له فتح التطبيق لا يرى وصلته في القائمة أيضًا.
- الجدول **لكل تطبيق**، لا لكل صفحة ولا لكل نقطة نهاية: كل من يحق له فتح التطبيق يستطيع طلب كل صفحاته واستدعاء كل نقاط نهايته. فإذا وجب ألا يرى جمهوران البيانات نفسها، فإما أن تفحص كل نقطة نهاية المستخدم بنفسها (نقطة نهاية SQL بمعاملات الجلسة، ونقطة نهاية Groovy بـ `req.user()`)، وإما أن تُقسم الصفحات ونقاط النهاية على تطبيقين، لكل منهما جدوله.

لذلك يكفي لإعطاء تطبيق لدور واحد سطرُ **سماح** واحد لملف صلاحياته.

**من يحق له تعديل التطبيق.** الصلاحيات المعتادة للكيان **تطبيق ويب** في ملف صلاحيات المستخدم: صلاحية العرض لسرد الملفات وقراءتها، وصلاحية التعديل لتغييرها، وصلاحية الإنشاء لإنشاء تطبيق. وأدوات MCP وعمليات REST تخضع للصلاحيات نفسها التي تخضع لها الشاشة. وتطبيق الويب الذي يغطيه تعريف موافقة لا يمكن تغييره بالأدوات ولا عبر REST، بل من شاشته فقط.

::: danger صلاحية تعديل تطبيق الويب تعني تشغيل كود على الخادم
من يستطيع تعديل تطبيق ويب يستطيع أن يضيف نقطة نهاية SQL تقرأ أي جدول، ونقطة نهاية Groovy تفعل كل ما يستطيعه الخادم، بحساب من يفتح التطبيق. فلا تعطِ صلاحية التعديل على الكيان **تطبيق ويب**، ولا أدوات تطبيقات الويب في تعريف أداة ذكاء اصطناعي، إلا لمن تأتمنه على قاعدة البيانات نفسها.
:::

**نقاط نهاية SQL تتجاوز صلاحيات الكيانات والحقول.** نقطة نهاية SQL تقرأ الجداول مباشرة، فالمستخدم الذي لا يحق له فتح فواتير المبيعات يحصل عليها مع ذلك من نقطة نهاية تقرؤها. وجدول صلاحيات التطبيق هو الحد الفاصل:

- ضع سطر **سماح** في كل تطبيق تعيد نقاط نهايته بيانات لا ينبغي أن يراها الجميع؛
- صفِّ كل استعلام بمعاملات الجلسة (`loginBranchId` و `accessibleLegalEntityIds` و `loginUserId` وغيرها)، فالصفحة لا تستطيع تزويرها؛
- لا تُعد أبدًا عمودًا لا ينبغي أن يراه جمهور التطبيق، حتى لو لم تعرضه الصفحة: الرد مقروء في المتصفح.

**صفحة كانت تستخدم حساب خدمة.** الصفحة القديمة التي كانت تستدعي نما بحساب مكتوب فيها كانت تستطيع كل ما يستطيعه ذلك الحساب. وبعد التحويل تعمل بحساب من ينظر إليها، فملف صلاحياته يحتاج إلى ما تستخدمه استدعاءات الصفحة: صلاحيات الكيان لكل كيان يُقرأ أو يُحفظ بـ `nama.records`، وسطر في **صلاحيات جداول النظام** لكل جدول نظام. وبماذا يجيب الاستدعاء إذا غابت الصلاحية:

| الاستدعاء | الرمز | الرسالة |
|---|---|---|
| `nama.records.find` و `list` و `remove` | 401، وهو رمز الجلسة المنتهية نفسه | «لا توجد لديك الصلاحية [RecordView] على النوع {0}» (و `[ListView]` مع `list`، و `Delete` مع `remove`) |
| `nama.records.save` | 400 | «لا توجد لديك الصلاحية [CreateDraft] على النوع {0}» |
| `nama.records.listSystemTable` | 403 | «غير مسموح لك بقراءة جدول النظام {0}» |

فالرمز 401 لا يعني دائمًا أن على المستخدم تسجيل الدخول من جديد: اقرأ الرسالة. أما `nama.lookups.itemPrice` و `itemPrices`، والصنف أو العميل المضبوط بكوده في سجل `nama.editor`، فلا تحتاج إلى صلاحيات على تلك الكيانات.

**بيانات دخول موجودة في صفحة.** اسم المستخدم أو كلمة المرور أو مفتاح API المكتوب في HTML عنصر أو في ملف من ملفات تطبيق ويب يقرؤه كل مستخدم يستطيع فتحه، ويعمل من خارج نما بصلاحيات الحساب الذي يخصه. ولا حاجة إلى شيء من ذلك أبدًا: الصفحة تعمل في جلسة من ينظر إليها. وإذا وجدت شيئًا منها فاحذفه وغيّر كلمة المرور والمفتاح: حذف العنصر لا يعيدها سرًّا.

## رسائل قد تظهر لك

| الرسالة | السبب | ما العمل |
|---|---|---|
| «هذا التطبيق غير متاح» — *This app is not available* | صفحة التطبيق داخل نما: الكود لا يطابق تطبيقًا محفوظًا، أو جدول الصلاحيات يرفض المستخدم | راجع الكود في الرابط، أو احفظ التطبيق، أو أضف سطر **سماح** |
| «غير مسموح لك بفتح تطبيق الويب {0}» — *You are not allowed to open the web app {0}* | جدول الصلاحيات يرفض المستخدم (الرمز 403) | عدّل الجدول |
| «تطبيق الويب {0} غير موجود» — *Web app {0} was not found* | لا يوجد تطبيق محفوظ بذلك الكود (الرمز 404) | راجع الكود؛ والمسودة لا تُقدَّم |
| «لم تقم بتسجيل الدخول» — *You are not logged in* | انتهت الجلسة (الرمز 401) | سجّل الدخول إلى نما من جديد |
| *nama.{0} needs the page to be opened inside Nama (from the Nama menu or a dashboard), not directly* (بالإنجليزية فقط) | صفحة مفتوحة مباشرة استدعت عضوًا يعمل داخل نما فقط | افحص `nama.hosted`؛ انظر [الحصول على window.nama](#lHSwl-aal-windownama) |
| «أجب أولًا عن نافذة نما المفتوحة ثم أعد المحاولة» — *Answer the open Nama dialog first, then try again* | استدعاء لـ `nama.editor` جاء ونافذة من استدعاء سابق ما زالت مفتوحة | انتظر كل استدعاء قبل التالي |
| «لم يتم حفظ السجل» — *The record was not saved* | المستخدم رفض تأكيدًا طلبه `nama.editor.save` | لا شيء: السجل كما كان |
| «لا يمكن تعديل هذا الحقل» — *This field cannot be edited* | في `errors` الخاصة بـ `nama.editor.newRecord`: قيمة افتراضية تسمّي حقلًا تعطّله الشاشة | احذف ذلك الحقل من `defaults` |
| «الاستعلام عن أسعار الأصناف يقبل {0} صنفًا على الأكثر في الطلب الواحد، وهذا الطلب به {1}. أرسل القائمة على أجزاء» — *The item price lookup takes {0} items in one call at most, and this call has {1}. Send the list in parts* | أُعطي `nama.lookups.itemPrices` أكثر من 500 عنصر (الرمز 400) | أرسل القائمة على أجزاء لا يزيد الواحد منها على 500 |
| «تطبيق الويب {0} ليس به نقطة نهاية على الخادم باسم {1}» — *Web app {0} has no server endpoint named {1}* | لا يوجد `server/<name>.sql` ولا `server/<name>.groovy`، أو في الاسم حرف غير مسموح | راجع الاسم وحالة أحرفه |
| «تم رفض استعلام SQL في نقطة نهاية تطبيق الويب {0}: {1}» — *The SQL of web app endpoint {0} was rejected: {1}* | الملف ليس جملة `SELECT` واحدة للقراءة فقط، أو لا يستطيع الفاحص قراءته (الرمز 500) | أبقِ جملة `SELECT` واحدة؛ وانقل الكتابة إلى نقطة نهاية Groovy؛ وانظر [الحدود](#nqT-nhy-SQL) لما لا يستطيع الفاحص قراءته |
| «تم إيقاف نقطة نهاية تطبيق الويب {0} لأن استعلامها استغرق أكثر من {1} ثانية. الحد هو حقل أقصى مدة بالثواني لتنفيذ استعلام اللوحات في الإعدادات العامة، أو 60 ثانية إذا كان ذلك الحقل فارغًا. صفِّ الاستعلام بالمعاملات ليقرأ الاستدعاء الواحد بيانات أقل» — *Web app endpoint {0} was stopped because its query ran longer than {1} seconds. The limit is the field Max Seconds To Execute Dashboard Query in Global Config, or 60 seconds when that field is empty. Filter the query by parameters so that one call reads less* | نقطة نهاية SQL اصطدمت [بحد الوقت](#nqT-nhy-SQL) (الرمز 500) | صفِّ بالمعاملات واقرأ على أجزاء، أو ارفع قيمة الحقل |
| «السطر {0} في جدول الصلاحيات ليس فيه «مطبق على». اختر مستخدمًا أو ملف صلاحيات أو مجموعة مستخدمين، أو احذف السطر» — *Line {0} of the access control grid has no Applicable For. Choose a user, a security profile or a user group, or delete the line* | تطبيق الويب يُحفظ وفيه سطر صلاحيات لا يسمّي أحدًا؛ وفي REST أُرسل `applicableFor` نصًّا | املأ **مطبق على** (في REST: كائن فيه `entityType`)، أو احذف السطر |
| «استعلام SQL في نقطة نهاية تطبيق الويب {0} يستخدم الاستبدال النصي المباشر (علامة تعجب بعد قوس البداية)، وهو غير مسموح به في تطبيقات الويب» — *The SQL of web app endpoint {0} uses literal substitution (an exclamation mark after the opening brace), which is not allowed in web apps* | الملف يحتوي على `{!` | اكتب موضع المعامل بالشكل `{name}` أو بأحد أشكال `x` |
| «معامل القائمة {0} في نقطة نهاية تطبيق الويب {1} فارغ، اكتب شرطه بصيغة xIN حتى تعني القائمة الفارغة عدم التصفية» — *The list parameter {0} of web app endpoint {1} is empty; write its condition in the xIN form so that an empty list means no filter* | أُرسلت مصفوفة فارغة للشكل `col in ({name})` | استخدم `{xIN,col,name}` |
| «المعامل {0} غير مسموح به في نقطة نهاية تطبيق الويب {1}: الأسماء التي تبدأ بـ login أو currentReplicationSite يملؤها الخادم» — *Parameter {0} of web app endpoint {1} is not allowed: names starting with login or currentReplicationSite are filled by the server* | في الجسم مفتاح ببادئة محجوزة | غيّر اسم المعامل |
| «تعذر ترجمة كود نقطة نهاية تطبيق الويب {0}: {1}» — *Web app endpoint {0} could not be compiled: {1}* | في ملف Groovy خطأ | أصلح السطر الذي يسمّيه النص |
| «الملف {0} تم تعديله بواسطة مستخدم آخر بعد آخر قراءة لك، ولم يتم حفظ أي شيء. اعرض قائمة الملفات مرة أخرى ثم أعد تطبيق تعديلك» — *File {0} was changed by someone else since you last read it, nothing was saved. List the files again and reapply your change* | `expectedSha256` لا يطابق الملف المحفوظ | اعرض الملفات من جديد وادمج |
| «النص المراد استبداله يجب أن يظهر مرة واحدة فقط في الملف {0}، لكنه يظهر {1} مرة» — *The text to replace must occur exactly once in file {0}, it occurs {1} times* | `oldText` في التعديل غائب أو مكرر | أرسل قطعة نص أطول لا تتكرر |
| «الملف {0} فارغ، ملف تطبيق الويب يجب أن يكون له محتوى» — *File {0} is empty, a web app file must have content* | أُرسل إلى `putFiles` ملف دون محتوى | اترك الملف، أو أعطه محتوى |
| «ملف البداية {0} غير موجود ضمن ملفات تطبيق الويب» — *The entry file {0} is not among the files of the web app* | يُحفظ التطبيق دون ملف بدايته: دفع أول لا يتضمنه، أو حذف له | ضمّن ملف البداية في الدفع الأول، أو صحّح **ملف البداية** |
| «تطبيق الويب {0} يحتاج إلى موافقة قبل حفظه، ولا يمكن تعديل ملفاته من هنا. قم بتعديله من شاشته» — *Web app {0} needs an approval before it is saved, its files can not be changed from here. Change it from its screen* | تعريف موافقة يغطي الكيان تطبيق ويب | عدّل التطبيق من شاشته |
