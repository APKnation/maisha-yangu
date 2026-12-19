import { Component, input, computed, inject } from '@angular/core';
import { ChartComponent } from '../../../../shared/chart/chart.component';
import { money } from '../../../../core/util/format';
import { ThemeService } from '../../../../core/services/theme.service';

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
  private readonly theme = inject(ThemeService);
  readonly income = input<number>(0);
  readonly expenses = input<number>(0);
  readonly savings = input<number>(0);

  protected readonly pieData = computed(() => {
    const dark = this.theme.dark();
    const total = this.income() + this.expenses() + this.savings();
    if (total <= 0) {
      return {
        labels: ['No data'],
        datasets: [{ data: [1], backgroundColor: [dark ? '#334155' : '#CBD5E1'] }],
      };
    }
    return {
      labels: ['Income', 'Expenses', 'Savings'],
      datasets: [
        {
          data: [this.income(), this.expenses(), this.savings()],
          backgroundColor: dark
            ? ['#60A5FA', '#FB7185', '#34D399']
            : ['#2563EB', '#E11D48', '#059669'],
          borderColor: dark ? '#111B2E' : '#FFFFFF',
          borderWidth: 3,
          hoverOffset: 10,
        },
      ],
    };
  });

  protected readonly pieOptions = computed(() => ({
    color: this.theme.dark() ? '#CBD5E1' : '#475569',
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          color: this.theme.dark() ? '#94A3B8' : '#64748B',
          font: { size: 12, family: 'var(--font-sans)' },
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
      tooltip: {
        backgroundColor: this.theme.dark() ? '#0B1220' : '#0F172A',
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
