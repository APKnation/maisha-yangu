import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import {
  PokerSession,
  CreateSessionDto,
  UpdateSessionDto,
  DailySummary,
  RangeSummary,
} from '../models/session.model';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private api = inject(ApiService);

  create(dto: CreateSessionDto) {
    return this.api.post<PokerSession>('/sessions', dto);
  }

  list(filters?: { gameType?: string; startDate?: string; endDate?: string }) {
    return this.api.get<PokerSession[]>('/sessions');
    // Note: filters are applied server-side via query params; keep simple here.
  }

  get(id: string) {
    return this.api.get<PokerSession>(`/sessions/${id}`);
  }

  update(id: string, dto: UpdateSessionDto) {
    return this.api.patch<PokerSession>(`/sessions/${id}`, dto);
  }

  remove(id: string) {
    return this.api.delete(`/sessions/${id}`);
  }

  daily(date: string) {
    return this.api.get<DailySummary>(`/stats/daily?date=${date}`);
  }

  range(startDate: string, endDate: string) {
    return this.api.get<RangeSummary>(
      `/stats/range?startDate=${startDate}&endDate=${endDate}`
    );
  }
}
