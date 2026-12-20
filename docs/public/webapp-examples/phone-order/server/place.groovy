class PlaceOrder implements WebAppEndpoint {
    static final BOOK = 'SOR'
    static final TERM = 'SOR'
    static final CUSTOMER_GROUP = 'CUS'

    Object handle(WebAppRequest req) {
        def body = req.json()
        if (!body?.lines)
            nama.fail('The order has no items')

        // One call is one transaction: when the order is refused, the new customer is not saved either
        def customer = body.customer ? nama.find('Customer', body.customer) : newCustomer(body)
        if (customer == null)
            nama.fail("There is no customer ${body.customer}", 404)

        def order = nama.create('SalesOrder', [
                book: BOOK, term: TERM, customer: customer,
                legalEntity: nama.legalEntity, sector: nama.sector, branch: nama.branch])
        body.lines.each { addLine(order, customer, it) }

        def outcome = nama.save(order, [confirmed: body.confirmed == true])
        return [id: order.id, code: order.code, netValue: order.money.netValue, customer: customer.code, waitingForApproval: outcome.waitingForApproval]
    }

    def newCustomer(body) {
        if (!body.name || !body.mobile)
            nama.fail('A new customer needs a name and a mobile number')
        // No code is given: the customer takes the next number of its group
        def customer = nama.create('Customer', [group: CUSTOMER_GROUP, name1: body.name, name2: body.name, 'contactInfo.mobile': body.mobile])
        nama.save(customer)
        return customer
    }

    void addLine(order, customer, requested) {
        def item = nama.find('InvItem', requested.item) ?: nama.fail("There is no item ${requested.item}", 404)
        // A line needs its unit: no screen is there to fill it from the item
        def uom = item.primaryUOM.baseUnit
        // The server finds the price. A price that the page sends is never used
        def price = nama.price(item: item, uom: uom, customer: customer, quantity: requested.quantity)
        def line = nama.newLine(order, 'details', [
                'item.item'                       : item,
                'quantity.quantity.primeQty.value': requested.quantity,
                'quantity.quantity.primeQty.uom'  : uom,
                'price.unitPrice'                 : price.unitPrice])
        (1..8).each { slot ->
            def discount = price."discount$slot"
            if (discount?.percentage)
                nama.set(line, "price.discount${slot}.percentage", discount.percentage)
        }
        order.details.add(line)
    }
}
