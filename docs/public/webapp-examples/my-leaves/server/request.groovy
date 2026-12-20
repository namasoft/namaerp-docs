class RequestLeave implements WebAppEndpoint {
    static final BOOK = 'LVD'
    static final TERM = 'LVD'

    Object handle(WebAppRequest req) {
        def body = req.json()
        def employee = nama.employee ?: nama.fail('Your user is not linked to an employee')
        def leave = nama.create('VacationDocument', [
                book        : BOOK, term: TERM,
                legalEntity : employee.legalEntity,
                employee    : employee,                  // never from the page
                vacationType: body.type,
                startDate   : body.startDate,
                returnDate  : body.returnDate,
                remarks     : body.remarks])
        def outcome = body.draft ? nama.saveDraft(leave) : nama.save(leave, [confirmed: body.confirmed == true])
        return [code: leave.code, waitingForApproval: outcome.waitingForApproval, warnings: outcome.warnings]
    }
}
