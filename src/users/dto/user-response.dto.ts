export class UserResponseDto {
  id: string;
  email: string;
  name: string;
  createdAt: Date;

  constructor(partial: Partial<UserResponseDto>) {
    Object.assign(this, partial);
  }
}
