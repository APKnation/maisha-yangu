import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import {
  DaybookEntry,
  CreateDaybookEntryDto,
  UpdateDaybookEntryDto,
  WeeklyInsight,
} from '../models/daybook.model';

@Injectable({ providedIn: 'root' })
export class DaybookService {
  private api = inject(ApiService);

  create(dto: CreateDaybookEntryDto) {
    return this.api.post<DaybookEntry>('/daybook', dto);
  }

  list() {
    return this.api.get<DaybookEntry[]>('/daybook');
  }

  get(id: string) {
    return this.api.get<DaybookEntry>(`/daybook/${id}`);
  }

  update(id: string, dto: UpdateDaybookEntryDto) {
    return this.api.patch<DaybookEntry>(`/daybook/${id}`, dto);
  }

  remove(id: string) {
    return this.api.delete(`/daybook/${id}`);
  }

  weekly(startDate: string) {
    return this.api.get<WeeklyInsight>(
      `/daybook/weekly?startDate=${startDate}`
    );
  }
}
