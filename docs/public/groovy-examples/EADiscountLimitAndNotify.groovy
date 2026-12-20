package com.namasoft.modules.supplychain.domain.utils.plugnplay.groovy

import com.namasoft.infra.domainbase.datafields.LongTextDF
import com.namasoft.infra.domainbase.entity.base.EntityAction
import com.namasoft.infra.domainbase.util.Result

/** {@code nama} needs no import: Nama adds it to every entity action script. */
class EADiscountLimitAndNotify implements EntityAction<Object> {
    @Override
    Result doAction(Object document, LongTextDF... parameters) {
        def (refuseAbove, notifyAbove) = [parameters[1], parameters[2]].collect { it?.toString() ? it.toString() as BigDecimal : null }
        def total = document.money.total?.primitiveValue ?: 0
        if (total == 0)
            return Result.createSuccessResult()
        def linesNet = document.money.netValue.primitiveValue - taxes(document)
        def discount = ((total - linesNet) * 100 / total).setScale(2, java.math.RoundingMode.HALF_UP)

        if (refuseAbove != null && discount > refuseAbove)
            return Result.createFailureResult("The discount of {0} is {1} percent, and the limit is {2} percent", document, discount, refuseAbove)
        // A refused save rolls the notification back with everything else, so only accepted documents are notified
        if (notifyAbove != null && discount > notifyAbove)
            nama.notify(to: parameters[3].toString(), about: document, title: "${document.code}: discount ${discount}%")
        return Result.createSuccessResult()
    }

    private static BigDecimal taxes(document) {
        return (1..4).sum { document.money."tax${it}Total"?.primitiveValue ?: 0 } as BigDecimal
    }

    @Override
    boolean shouldNotDisplayEntityFlowNameWhenFailure() {
        return true
    }

    @Override
    String describe() {
        return "Refuses a sales document whose total discount is above a limit, and notifies an employee when it is above a lower one."
    }

    @Override
    List<String> columnNames() {
        return ["Not used - leave empty", "Refuse above this discount percent", "Notify above this discount percent", "Code of the employee to notify"]
    }
}
