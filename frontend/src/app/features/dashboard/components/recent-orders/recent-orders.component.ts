import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { FinanceRecord } from '../../../../core/models/life.model';
import { money } from '../../../../core/util/format';

/**
 * Recent financial records table — like the reference dashboard's recent orders table.
 */
@Component({
  selector: 'app-dashboard-recent-orders',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './recent-orders.component.html',
  styleUrl: './recent-orders.component.css',
})
export class RecentOrdersComponent {
  readonly records = input<FinanceRecord[]>([]);
  protected readonly money = money;

  protected statusPill(status: string): 'pill-blue' | 'pill-amber' | 'pill-red' {
    switch (status) {
      case 'completed': return 'pill-blue';
      case 'pending': return 'pill-amber';
      default: return 'pill-red';
    }
  }
}
