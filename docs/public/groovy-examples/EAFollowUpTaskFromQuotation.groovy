package com.namasoft.modules.supplychain.domain.utils.plugnplay.groovy

import com.namasoft.infra.domainbase.datafields.LongTextDF
import com.namasoft.infra.domainbase.entity.base.EntityAction
import com.namasoft.infra.domainbase.util.Result

/** {@code nama} needs no import: Nama adds it to every entity action script. */
class EAFollowUpTaskFromQuotation implements EntityAction<Object> {
    static final int DEFAULT_DAYS = 3

    @Override
    Result doAction(Object quotation, LongTextDF... parameters) {
        def taskCode = "FU-${quotation.code}"
        def task = nama.find('WorkTask', taskCode)
        if (!quotation.salesMan) {
            if (task)
                nama.delete(task)
            return Result.createSuccessResult()
        }
        task = task ? nama.edit(task) : nama.create('WorkTask', [code: taskCode, taskStatus: 'NotStarted'])
        def days = (parameters[1]?.toString() ?: DEFAULT_DAYS) as int
        def followUpDay = quotation.valueDate.plusDays(days)
        nama.set(task, [
                name1            : "متابعة عرض السعر ${quotation.code}",
                name2            : "Follow up quotation ${quotation.code}",
                actualResponsible: quotation.salesMan,
                relatedTo        : quotation.customer,
                plannedStartFrom : followUpDay,
                plannedEndIn     : followUpDay,
                remarks          : "${quotation.customer?.name1}: ${quotation.money.netValue}",
                ref1             : quotation])
        nama.save(task)
        return Result.createSuccessResult()
    }

    @Override
    String describe() {
        return "On Post Commit of a Sales Quotation, creates a Work Task for the salesman to follow it up, and keeps the task in step each time the quotation is saved."
    }

    @Override
    List<String> columnNames() {
        return ["Not used - leave empty", "Days after the quotation date (3 when empty)"]
    }
}
