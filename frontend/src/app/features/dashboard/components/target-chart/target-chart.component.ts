import { Component, input, computed } from '@angular/core';
import { ChartComponent } from '../../../../shared/chart/chart.component';
import { money } from '../../../../core/util/format';

/**
 * Monthly target progress — doughnut chart.
 * Shows how much of the monthly target has been reached.
 */
@Component({
  selector: 'app-dashboard-target-chart',
  standalone: true,
  imports: [ChartComponent],
  templateUrl: './target-chart.component.html',
  styleUrl: './target-chart.component.css',
})
export class TargetChartComponent {
  protected readonly money = money;
  readonly value = input<number>(0);      // current progress
  readonly target = input<number>(0);    // monthly target
  readonly label = input<string>('Monthly Target');

  readonly percent = computed(() => {
    const t = this.target();
    if (!t || t <= 0) return 0;
    return Math.min(100, Math.round((this.value() / t) * 100));
  });

  protected readonly doughnutData = computed(() => {
    const p = this.percent();
    return {
      labels: ['Reached', 'Remaining'],
      datasets: [
        {
          data: [p, Math.max(0, 100 - p)],
          backgroundColor: ['var(--color-primary)', 'var(--color-hairline)'],
          borderWidth: 0,
          hoverOffset: 16,
        },
      ],
    };
  });

  protected readonly doughnutOptions = computed(() => ({
    maintainAspectRatio: false,
    cutout: '78%',
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: false,
      },
    },
    animation: {
      duration: 1200,
      easing: 'easeInOutQuart',
    },
  }));
}
