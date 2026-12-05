export class DaybookEntryResponseDto {
    id;
    userId;
    date;
    mood;
    moodLabel;
    notes;
    createdAt;
    updatedAt;
    constructor(partial) {
        Object.assign(this, partial);
    }
}
//# sourceMappingURL=daybook-entry-response.dto.js.map