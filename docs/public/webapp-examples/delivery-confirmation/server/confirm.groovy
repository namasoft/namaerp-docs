class ConfirmDelivery implements WebAppEndpoint {
    Object handle(WebAppRequest req) {
        def body = req.json()
        // find first, edit later: a record that was opened with edit has to be saved
        def delivery = nama.find('DeliveryDocument', body?.id) ?: nama.fail('This delivery no longer exists', 404)
        if (nama.employee == null || delivery.driver?.id != nama.employee.id)
            nama.fail('This delivery belongs to another driver', 403)
        if (delivery.date1)
            return [code: delivery.code, alreadyConfirmed: true]     // pressed twice, or sent again after a lost connection

        delivery = nama.edit(delivery)
        delivery.details.each { line ->
            def delivered = body.delivered?.get(hex(line.id))
            if (delivered == null || delivered < 0 || delivered > line.quantity.quantity.primeQty.value.primitiveValue)
                nama.fail("The delivered quantity of ${line.item.item.code} is not valid")
            nama.set(line, 'deliveredQty', delivered)
        }
        nama.set(delivery, [
                date1     : nama.today,
                attachment: nama.file("signature-${delivery.code}.png", body.signature.decodeBase64())])
        nama.save(delivery)

        if (delivery.salesMan)
            nama.notify(to: delivery.salesMan, about: delivery, title: "${delivery.code} was delivered to ${delivery.customer?.name2 ?: delivery.customer?.name1}")
        return [code: delivery.code, alreadyConfirmed: false]
    }

    String hex(id) {
        return id.toString().replace('-', '').toUpperCase()
    }
}
