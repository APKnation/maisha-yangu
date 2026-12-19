import { Component, input, computed } from '@angular/core';
import { ChartComponent } from '../../../../shared/chart/chart.component';
import { money } from '../../../../core/util/format';

/**
 * Activity breakdown — pie/doughnut chart.
 * Shows the share of income vs expenses vs savings.
 */
@Component({
  selector: 'app-dashboard-activity-chart',
  standalone: true,
  imports: [ChartComponent],
  templateUrl: './activity-chart.component.html',
  styleUrl: './activity-chart.component.css',
})
export class ActivityChartComponent {
  protected readonly money = money;
  readonly income = input<number>(0);
  readonly expenses = input<number>(0);
  readonly savings = input<number>(0);

  protected readonly pieData = computed(() => {
    const total = this.income() + this.expenses() + this.savings();
    if (total <= 0) {
      return { labels: ['No data'], datasets: [{ data: [1], backgroundColor: ['var(--color-hairline)'] }] };
    }
    return {
      labels: ['Income', 'Expenses', 'Savings'],
      datasets: [
        {
          data: [this.income(), this.expenses(), this.savings()],
          backgroundColor: ['var(--color-primary)', 'var(--color-loss)', 'var(--color-gain)'],
          borderWidth: 0,
          hoverOffset: 16,
        },
      ],
    };
  });

  protected readonly pieOptions = computed(() => ({
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          color: 'var(--color-ink-muted)',
          font: { size: 12, family: 'var(--font-sans)' },
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx: any) => {
            const total = this.income() + this.expenses() + this.savings();
            const pct = total > 0 ? ((ctx.parsed ?? 0) / total * 100).toFixed(0) : '0';
            return `${ctx.label}: ${pct}%`;
          },
        },
      },
    },
    animation: {
      duration: 1200,
      easing: 'easeInOutQuart',
    },
  }));
}
