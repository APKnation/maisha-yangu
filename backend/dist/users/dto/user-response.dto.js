export class UserResponseDto {
    id;
    email;
    name;
    createdAt;
    constructor(partial) {
        Object.assign(this, partial);
    }
}
//# sourceMappingURL=user-response.dto.js.map