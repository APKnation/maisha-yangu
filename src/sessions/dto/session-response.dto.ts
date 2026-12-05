export class SessionResponseDto {
  id: string;
  userId: string;
  date: string;
  gameType: 'cash' | 'tournament';
  stakes: string;
  buyIn: number;
  cashOut: number | null;
  durationMinutes: number;
  location: string | null;
  notes: string | null;
  profit: number | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<SessionResponseDto>) {
    Object.assign(this, partial);
  }
}
