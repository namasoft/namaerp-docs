---
description: "واجهة تقييمات الموظفين (HR Employee Evaluations API): واجهة REST للقراءة فقط تُرجع الموظف ومشرفه المباشر وآخر تقييم موظف معتمد له في سنة رواتب، والسطر الذي تحتاجه في ملف الصلاحيات."
---
# واجهة تقييمات الموظفين (HR Employee Evaluations API)

تُرجع واجهة تقييمات الموظفين في كائن JSON واحد الموظفَ ومشرفه المباشر وآخر [تقييم موظف](/ar/modules/hr/performance/employee-evaluation) معتمد له في سنة رواتب، مع تقسيم أسطره إلى أهداف وجدارات. الواجهة للقراءة فقط، وهي موجهة لنظام خارجي مثل منصة لإدارة الأداء أو المواهب.

## منح مستخدم صلاحية الوصول

لا تجيب الواجهة إلا مفاتيح API التي يحق لمستخدمها استخدام `HREvaluationsAPI`:

1. أنشئ مفتاح API للمستخدم الذي سيتصل به النظام الخارجي. راجع [كيفية إنشاء مفتاح الواجهة البرمجية](/ar/integration/nama-erp-api#kyfy-nsh-mftH-lwjh-lbrmjy).
2. اسمح لملف صلاحيات هذا المستخدم بإحدى طريقتين:
   - في صفحة **صلاحيات جداول النظام** في [ملف الصلاحيات](/ar/platform/security/security-profiles#SfH-SlHyt-jdwl-lnZm-System-Tables-Access)، أضف سطراً **اسم الجدول** فيه `HREvaluationsAPI` و**سماح - منع** فيه *سماح*.
   - أو استخدم ملف صلاحيات بـ[صلاحيات كاملة](/ar/platform/security/security-profiles#SlHyt-kml-Full-Authority).

كيف تُقرأ أسطر **صلاحيات جداول النظام** لهذا الاسم:

| الأسطر في ملف الصلاحيات | النتيجة |
|---|---|
| لا يوجد سطر باسم `HREvaluationsAPI` | يُرفض الطلب بالحالة 403. |
| سطر *سماح* باسم `HREvaluationsAPI` (لا يُفرَّق بين الحروف الكبيرة والصغيرة) | مسموح. |
| سطر *سماح* وسطر *منع* كلاهما باسم `HREvaluationsAPI` | مرفوض: *منع* هو الغالب. |
| سطر بنمط فقط مثل `*` أو `HR*` | مرفوض. النمط يفتح الجداول فقط ولا يفتح هذه الواجهة أبداً، فملف الصلاحيات الذي فتح كل الجداول من قبل لا يكتسبها. |

ملف الصلاحيات الذي له **صلاحيات كاملة**، والمستخدم الذي معرّف دخوله `admin`، وكل مستخدم [معامل كمدير](/ar/platform/security/users-and-login#Treat-As-Admin)، مسموح لهم دائماً أياً كان محتوى الجدول.

## الطلب

```
GET https://<your-server>/erp/hr-api/employee-evaluation?employeeCode=E001&year=2026
X-API-Key: <your-api-key>
```

| المُدخل | إلزامي | المعنى |
|---|---|---|
| `employeeCode` | نعم | كود الموظف. |
| `year` | لا | كود **سنة الرواتب**. إن لم يُرسل تُستخدم سنة الرواتب التي تغطي تاريخ اليوم لهذا الموظف. |

لا يُقبل إلا `GET`.

```bash
curl -H "X-API-Key: <your-api-key>" \
  "https://<your-server>/erp/hr-api/employee-evaluation?employeeCode=E001&year=2026"
```

## الاستجابة

```json
{
  "employeeId": "E001",
  "employeeName": "أحمد علي",
  "directManager": {
    "managerId": "E010",
    "managerName": "سارة حسن",
    "managerEmail": "sara@example.com"
  },
  "annualEvaluation": {
    "year": "2026",
    "finalScore": 87.5,
    "goals": [
      { "goalId": "G01", "title": "زيادة المبيعات", "target": 30, "actual": 27 }
    ],
    "competencies": [
      { "competencyId": "C01", "name": "العمل الجماعي", "achievedScore": 8 }
    ]
  }
}
```

| الحقل | مصدره |
|---|---|
| `employeeId` و`employeeName` | كود الموظف واسمه. |
| `directManager` | **المشرف المباشر** للموظف: كوده واسمه والبريد الإلكتروني في بيانات الاتصال الخاصة به. `null` إن لم يكن للموظف مشرف مباشر. |
| `annualEvaluation` | آخر **تقييم موظف** معتمد لهذا الموظف في سنة الرواتب هذه، بحسب **التاريخ الفعلي**. وتُتجاهل المسودات والتقييمات غير المعتمدة. `null` إن لم يوجد تقييم، أو إن لم توجد سنة رواتب تغطي تاريخ اليوم ولم يُرسل `year`. |
| `annualEvaluation.year` | كود سنة الرواتب. |
| `annualEvaluation.finalScore` | **النسبة النهائية** للتقييم. |
| `goals` | عنصر لكل سطر تقييم **نوع العنصر** في عنصره *هدف*: `goalId` و`title` هما كود العنصر واسمه، و`target` هو **الدرجة العظمى للعنصر** في السطر، و`actual` هو **النقاط** في السطر. |
| `competencies` | عنصر لكل سطر تقييم **نوع العنصر** في عنصره *جدارة*: `competencyId` و`name` هما كود العنصر واسمه، و`achievedScore` هو **النقاط** في السطر. |

الاسم هو الاسم العربي للسجل، أو الاسم الإنجليزي إن كان العربي فارغاً. والأسطر التي ليس لعنصر تقييمها **نوع عنصر** لا تظهر في أي من القائمتين، فحدد النوع على كل عنصر يجب أن يراه النظام الخارجي؛ راجع [عنصر تقييم](/ar/modules/hr/performance/employee-evaluation#aanSr-tqyym----maayr-tqyym-wHd).

## مواصفات OpenAPI

يسرد متصفح الواجهة البرمجية هذه الواجهة تحت **Special Purpose APIs** ‏(`/erp/browseapi/browsespecialpurposesapi.html`) باسم **HR Employee Evaluations**؛ افتحها من هناك لقراءة المرجع وإرسال طلبات تجريبية. أما ملف المواصفات نفسه فعلى:

```
https://<your-server>/erp/browseapi/openapi/hr-evaluations-open-api-template.json
```

## رسائل قد تظهر لك

رد الخطأ كائن JSON بالشكل `{"code": "...", "message": "..."}` مع حالة HTTP المذكورة أدناه. والرسالة بالإنجليزية دائماً، لذلك تُقتبس هنا بالإنجليزية.

| الرسالة | السبب | ما تفعله |
|---|---|---|
| *employeeCode is required* | 400 ‏`bad-request`: المُدخل `employeeCode` غير موجود أو فارغ. | أرسل كود الموظف. |
| *Send a valid API key in the X-API-Key header* | 401 ‏`unauthorized`: الطلب بلا ترويسة `X-API-Key`. والمفتاح غير الصحيح أو المحظور يُرجع كذلك 401 ‏`unauthorized` مع السبب في الرسالة. | أرسل مفتاح API صحيحاً. |
| *You are not allowed to use {0}. Add an Allow line named {0} to System Tables Access in your security profile, or give the profile Full Authority* | 403 ‏`forbidden`: مستخدم المفتاح غير مسموح له باستخدام `HREvaluationsAPI`. | أضف السطر الموصوف في [منح مستخدم صلاحية الوصول](#mnH-mstkhdm-SlHy-lwSwl). |
| *Employee {0} was not found* | 404 ‏`not-found`: لا يوجد موظف بهذا الكود. | راجع الكود. |
| *HR year {0} was not found* | 404 ‏`not-found`: لا توجد سنة رواتب بالكود المرسل في `year`. | راجع الكود، أو لا ترسل `year` لاستخدام سنة الرواتب الحالية. |
| *Use GET* | 405 ‏`method-not-allowed`: استُخدمت طريقة غير `GET`. | استخدم `GET`. |
