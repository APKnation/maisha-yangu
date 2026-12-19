import { Component, input } from '@angular/core';
import { ChartComponent } from '../../../../shared/chart/chart.component';
import { money } from '../../../../core/util/format';

/**
 * 30-day finance trend chart — bar (income/expenses/savings) + line (net cash flow).
 * Reuses the existing Chart.js wrapper.
 */
@Component({
  selector: 'app-dashboard-pulse-chart',
  standalone: true,
  imports: [ChartComponent],
  templateUrl: './pulse-chart.component.html',
  styleUrl: './pulse-chart.component.css',
})
export class PulseChartComponent {
  protected readonly money = money;
  readonly data = input<any>(null);
  readonly options = input<any>(null);
  readonly hasData = input<boolean>(false);
  readonly hasOutOfRange = input<boolean>(false);
  readonly totals = input<any>(null);
}
