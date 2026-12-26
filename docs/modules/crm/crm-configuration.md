---
entities: [ConfigEntry]
menu: Administration → Settings → System Settings
---

# CRM Settings

The CRM module has its own settings screen, reached from the configuration area rather than from the CRM menu itself: open **Administration → Settings → System Settings** and pick the **CRM Settings** record. It is refreshingly short — six options and three grids.

Two of the options change how staff enter data every day, so it is worth setting them deliberately rather than leaving the defaults.

## The options

| Setting | Arabic label | Field id | What it does |
|---|---|---|---|
| **Complaint Source** | مصدر الشكوى | `value.compliantSource` | Pre-fills the *Source* field on a new complaint. Default is Sales Invoice. Set it to whatever your support desk sees most often. |
| **fill Responsible Employee With Current Employee** | السماح بجعل القيمة الافتراضية للموظف بالمسئول بالحالي | `value.fillResponsibleEmployeeWithCurrentEmployee` | On a new lead, defaults the responsible employee to the employee linked to the logged-in user. On by default. With active [Lead Assignment Rules](/modules/crm/sales-pipeline/crm-lead-assignment#When-a-lead-is-assigned), it applies only to leads that match no rule. |
| **Number Of Result Sources Of Complaint** | عدد مصادر الشكوى | `value.numberOfRows` | Caps how many source documents (sales invoices or service contracts) the complaint screen's search action reads when it looks up a customer's source documents. Empty or zero means 10. |
| **Allow Creating Maintenance Invoice With Customer Different From Machine Customer** | إنشاء فاتورة الصيانة بعميل مختلف عن العميل الموجود في الآلة | `value.createInvoiceWithDifferentCustomer` | Without it, saving a Maintenance Order Request, Maintenance Order, Maintenance Notice, Maintenance Contract, Maintenance Visit, Pre-Installation Preview, Maintenance Sales Quotation or Maintenance Sales Order that names a machine overwrites the document's Customer and Contact with the machine's. With it, the machine's customer and contact are filled only when the document's own boxes are empty, so you can keep a different customer — a landlord, a head office or an insurer paying for work on someone else's machine. |
| **Allow Editing CRM Lead After Connection** | السماح بتعديل خيط البيع بعد ربطه | `value.allowEditingLeadAfterConnection` | Lets a lead stay editable after it has been converted to a customer. Without it, saving a lead that has been converted to a customer is refused with *Cannot be updated as it is converted to customer* — «لا يمكن التعديل - تم تحويله لعميل». |
| **Do Not Filter Machine By Customer** | عدم الفلترة على الآلة بالعميل | `value.doNotFilterMachineByCustomer` | Removes the customer filter from the machine picker on maintenance documents, so any machine can be selected regardless of who owns it. |
| **Add Questionnaires Page To** (grid) | إضافة صفحة الاستبيانات إلى | `value.addQuestionairsPageTo` | Lists the screens that should gain a related-questionnaires page. Add an entity type here and its edit screen grows a page showing questionnaires linked to that record. |
| **Lead Working Hours** (grid) | ساعات العمل لمتابعة العملاء المرتقبين | `value.leadWorkingHours` | The hours counted in the time limit for acting on a lead. Empty means all hours. See [Working hours](/modules/crm/sales-pipeline/crm-lead-assignment#Working-hours). |
| **Who Can Change The Lead Responsible Employee** (grid) | من يغير الموظف المسئول عن العميل المرتقب | `value.leadOwnerChangeUsers` | Allow or prevent changing a lead's owner directly. Empty means everyone can. See [Who can change the owner directly](/modules/crm/sales-pipeline/crm-lead-assignment#Who-can-change-the-owner-directly). |
| **Calculate Affordability Of Finance Leads** | حساب القدرة الشرائية لعملاء التمويل | `value.calculateAffordability` | Calculates the highest price a finance lead can afford, and its grade. Off by default. Regenerate the default screens of `CRMLead` after changing it. See [Affordability of finance leads](/modules/crm/sales-pipeline/crm-lead-deal-details#Affordability-of-finance-leads). |
| **Medium Affordability Excess Percentage** | نسبة الزيادة المقبولة للقدرة المتوسطة | `value.mediumAffordabilityPercent` | How far the deal value can exceed that price and still be graded Medium. Empty or 0 means 35%. |
| **Affordability Query** / **Affordability Script** | استعلام أعلى سعر يتحمله العميل / كود Groovy لأعلى سعر يتحمله العميل | `value.affordabilityQuery`, `value.affordabilityScript` | Your own equation, in SQL or Groovy. Fill one at most; if both are empty, the default equation is used. See [Your own equation](/modules/crm/sales-pipeline/crm-lead-deal-details#Your-own-equation). |
| **Default Phone Country Code** | كود الدولة الافتراضي لأرقام الهواتف | `value.defaultPhoneCountryCode` | For example `+966`. Lets a local number match the same number written with its country code, in lead channels and lead assignment. See [Phone matching](/modules/crm/sales-pipeline/crm-lead-channels#Phone-matching). |
| **Days Between Contact Attempts** | عدد الأيام بين محاولات التواصل | `value.daysBetweenContactAttempts` | A lead contact attempt closer than this to a counted one is saved but not counted. See [Contact Attempts](/modules/crm/sales-pipeline/crm-lead-contact-attempts#Which-attempts-count). |
| **Do Not Count Attempts At The Same Hour** | عدم احتساب محاولتين في نفس الساعة | `value.contactAttemptsAtDifferentHours` | An attempt in the same clock hour as a counted one is saved but not counted. |
| **Set A Reminder For The Next Attempt When There Is No Answer** | إنشاء تذكير بموعد المحاولة التالية عند عدم الرد | `value.remindOfNextContactAttempt` | An attempt with no answer gives the lead a reminder on its next attempt date. Off by default. See [Lead Reminders](/modules/crm/sales-pipeline/crm-lead-reminders#Remind-of-the-next-contact-attempt). |

![The Settings tab of CRM Settings](../../ar/modules/crm/images/config/crm-settings-tab-en.png)

## One option that is narrower than it sounds

**fill Responsible Employee With Current Employee** reads as a module-wide default. It is not — it is honoured by the **lead** screen only.

Several other screens in the module fill the responsible employee with the current user *regardless of this setting* — among them the [Call](/modules/crm/activities/crm-calls) and the [CRM Task](/modules/crm/activities/crm-tasks-and-follow-ups) — and switching it off will not stop them. If you turn it off expecting the auto-fill to stop everywhere, you will be surprised. Treat it as a lead-screen setting and nothing more.

## What is not here

The settings screen carries no options at all for the risk register or the Kitchen Net screens, and only two for the whole maintenance suite — the invoice-customer relaxation and the machine-filter switch. Everything else about how maintenance behaves is configured on the document terms instead. See [Maintenance Document Terms](/modules/crm/document-terms/crm-maintenance-terms).

If you want users to raise a Trouble Ticket straight from an error message, that is not set here either: choose Trouble Ticket as the **Entity Type For Reporting Errors** in Global Config — see [Error reporting](/platform/global-config/global-config-sales#Error-reporting). The tickets it creates are ordinary ones that your staff handle in [the Support folder](/modules/crm/support/crm-support-overview).

Reporting: none. This screen has no print form, and CRM ships no system reports (see [CRM Reports and Printed Forms](/modules/crm/crm-reports-and-forms)).
