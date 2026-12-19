import { Component, input } from '@angular/core';
import { money } from '../../../../core/util/format';

/**
 * Metric cards row — like the reference dashboard's metric cards.
 * Each card shows a big value, a label, and a change badge (+/- trend).
 */
@Component({
  selector: 'app-dashboard-metrics',
  standalone: true,
  imports: [],
  templateUrl: './metrics.component.html',
  styleUrl: './metrics.component.css',
})
export class MetricsComponent {
  protected readonly money = money;
  readonly balance = input<number>(0);
  readonly income = input<number>(0);
  readonly expenses = input<number>(0);
  readonly savings = input<number>(0);

  readonly balanceChange = input<string>('+12.4%');
  readonly incomeChange = input<string>('+8.2%');
  readonly expensesChange = input<string>('-3.1%');
  readonly savingsChange = input<string>('+15.6%');

  protected changeTone(change: string): 'gain' | 'loss' | 'neutral' {
    if (!change) return 'neutral';
    const sign = change.charAt(0);
    if (sign === '+') return 'gain';
    if (sign === '−' || sign === '-') return 'loss';
    return 'neutral';
  }
}
