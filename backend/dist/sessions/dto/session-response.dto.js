export class SessionResponseDto {
    id;
    userId;
    date;
    gameType;
    stakes;
    buyIn;
    cashOut;
    durationMinutes;
    location;
    notes;
    profit;
    createdAt;
    updatedAt;
    constructor(partial) {
        Object.assign(this, partial);
    }
}
//# sourceMappingURL=session-response.dto.js.map