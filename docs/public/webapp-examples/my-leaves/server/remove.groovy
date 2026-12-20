class RemoveLeave implements WebAppEndpoint {
    static final REMOVABLE = ['Draft', 'ApprovalReturned', 'ApprovalRejected']

    Object handle(WebAppRequest req) {
        def leave = nama.find('VacationDocument', req.json()?.id) ?: nama.fail('This request no longer exists', 404)
        if (nama.employee == null || leave.employee?.id != nama.employee.id)
            nama.fail('This request belongs to another employee', 403)
        if (!(leave.documentFileStatus.toString() in REMOVABLE))
            nama.fail('A request that was sent can not be deleted')
        nama.delete(leave)
        return [deleted: true]
    }
}
