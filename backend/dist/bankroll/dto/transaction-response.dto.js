export class TransactionResponseDto {
    id;
    userId;
    type;
    amount;
    date;
    method;
    notes;
    createdAt;
    constructor(partial) {
        Object.assign(this, partial);
    }
}
//# sourceMappingURL=transaction-response.dto.js.map