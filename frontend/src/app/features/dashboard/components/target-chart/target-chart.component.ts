import { Component, input, computed, inject } from '@angular/core';
import { ChartComponent } from '../../../../shared/chart/chart.component';
import { money } from '../../../../core/util/format';
import { ThemeService } from '../../../../core/services/theme.service';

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
  private readonly theme = inject(ThemeService);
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
    const dark = this.theme.dark();
    return {
      labels: ['Reached', 'Remaining'],
      datasets: [
        {
          data: [p, Math.max(0, 100 - p)],
          backgroundColor: dark ? ['#78B88D', '#303B2E'] : ['#2F6F4E', '#E1E5DA'],
          borderColor: dark ? '#191F18' : '#FFFFFF',
          borderWidth: 3,
          hoverOffset: 10,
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
