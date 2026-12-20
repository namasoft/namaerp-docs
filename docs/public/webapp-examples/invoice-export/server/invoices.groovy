import com.fasterxml.jackson.databind.ObjectMapper

import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Duration

/**
 * Files under server/ are never sent to the browser, so one file can hold the query, the CSV and the call of the
 * outside service. The page says which action it wants.
 */
class Invoices implements WebAppEndpoint {
    static final JSON = new ObjectMapper()                       // groovy.json is not installed with Nama
    static final SERVICE_URL = 'https://api.accountant.example/v1/invoices'

    Object handle(WebAppRequest req) {
        def body = req.json()
        def invoices = find(body)
        switch (body.action) {
            case 'download':
                req.response.contentType('text/csv; charset=utf-8')
                return csv(invoices)
            case 'email':
                if (!nama.employee)
                    nama.fail('Your user is not linked to an employee')
                def addresses = nama.email(
                        to         : nama.employee,
                        subject    : "Invoices ${body.fromDate} - ${body.toDate}",
                        body       : "<p>${invoices.size()} invoices are attached.</p>",
                        attachments: [nama.file('invoices.csv', csv(invoices))])
                return [count: invoices.size(), addresses: addresses]
            case 'send':
                return [count: invoices.size(), reference: send(invoices)]
            default:
                nama.fail("There is no action ${body.action}")
        }
    }

    /** SQL with parameters chooses the records, then the entities give every field and reference. */
    List find(body) {
        def rows = nama.sql.rows('''
            select top (500) i.id from SalesInvoice i
            where i.commitedBefore = 1
              and {[xBetween],i.valueDate,fromDate,toDate}
              and {xIN,i.legalEntity_id,accessibleLegalEntityIds}
            order by i.valueDate, i.code''', [fromDate: body.fromDate, toDate: body.toDate])
        return rows.collect { nama.find('SalesInvoice', it.id) }
    }

    byte[] csv(List invoices) {
        def lines = [['invoice', 'date', 'customer', 'customer name', 'tax number', 'item', 'quantity', 'net value']]
        invoices.each { invoice ->
            def customer = invoice.customer
            invoice.details.each { line ->
                lines << [invoice.code, invoice.valueDate, customer?.code, customer?.name1, customer?.taxInfo?.taxRegNo,
                          line.item.item?.code, line.quantity.quantity.primeQty.value, line.price.netValue]
            }
        }
        def text = lines.collect { line -> line.collect { quoted(it) }.join(',') }.join('\r\n')
        return ('\uFEFF' + text).getBytes('UTF-8')               // the mark that makes Excel read Arabic correctly
    }

    String quoted(value) {
        def text = value == null ? '' : value.toString()
        // A spreadsheet runs a text that starts with one of these as a formula
        if (text && text[0] in ['=', '+', '-', '@'] && !text.isNumber())
            text = "'" + text
        return '"' + text.replace('"', '""') + '"'
    }

    /** The key is a Java option of the server (-Daccountant.key=...), so it is in no file of the app. */
    String send(List invoices) {
        def key = System.getProperty('accountant.key') ?: nama.fail('The key of the accountant service is not set on the server')
        def payload = invoices.collect { nama.toMap(it, ['code', 'valueDate', 'customer.code', 'money.netValue']) }
        def request = HttpRequest.newBuilder(URI.create(SERVICE_URL))
                .timeout(Duration.ofSeconds(20))                 // the call keeps a database transaction open
                .header('Authorization', "Bearer $key")
                .header('Content-Type', 'application/json')
                .POST(HttpRequest.BodyPublishers.ofString(JSON.writeValueAsString(payload)))
                .build()
        def answer = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString())
        if (answer.statusCode() >= 300) {
            nama.log("accountant service answered ${answer.statusCode()}: ${answer.body()}")
            nama.fail("The accountant service refused the invoices (status ${answer.statusCode()})")
        }
        return JSON.readValue(answer.body(), Map).reference
    }
}
