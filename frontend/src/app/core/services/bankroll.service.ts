import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import {
  BankrollTransaction,
  DepositDto,
  WithdrawalDto,
  BankrollTotals,
  BalanceResponse,
} from '../models/bankroll.model';

@Injectable({ providedIn: 'root' })
export class BankrollService {
  private api = inject(ApiService);

  deposit(dto: DepositDto) {
    return this.api.post<BankrollTransaction>('/bankroll/deposit', dto);
  }

  withdrawal(dto: WithdrawalDto) {
    return this.api.post<BankrollTransaction>('/bankroll/withdrawal', dto);
  }

  list() {
    return this.api.get<BankrollTransaction[]>('/bankroll');
  }

  balance() {
    return this.api.get<BalanceResponse>('/bankroll/balance');
  }

  totals(startDate?: string, endDate?: string) {
    let url = '/bankroll/totals';
    const params: string[] = [];
    if (startDate) params.push(`startDate=${startDate}`);
    if (endDate) params.push(`endDate=${endDate}`);
    if (params.length) url += `?${params.join('&')}`;
    return this.api.get<BankrollTotals>(url);
  }

  update(id: string, dto: Partial<WithdrawalDto>) {
    return this.api.patch<BankrollTransaction>(`/bankroll/${id}`, dto);
  }

  remove(id: string) {
    return this.api.delete(`/bankroll/${id}`);
  }
}
