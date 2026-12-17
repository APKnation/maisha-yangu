import { Component, inject, input, effect, viewChild, ElementRef, afterNextRender } from '@angular/core';
import { signal } from '@angular/core';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

/**
 * Reusable chart wrapper for Chart.js.
 *
 * Supported types: 'bar' | 'line' | 'doughnut' | 'pie'
 *
 * Usage:
 *   <app-chart [type]="'bar'" [data]="chartData()" [options]="chartOptions()" />
 */
@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [],
  template: `<canvas #canvas></canvas>`,
  styles: `
    :host {
      display: block;
      width: 100%;
      height: 100%;
      min-height: 200px;
    }
    canvas {
      width: 100% !important;
      height: 100% !important;
      display: block;
    }
  `,
})
export class ChartComponent {
  readonly type = input<'bar' | 'line' | 'doughnut' | 'pie'>('bar');
  readonly data = input<any>(null);
  readonly options = input<any>(null);

  private readonly canvasEl = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private chartRef = signal<Chart | null>(null);

  private createChart() {
    const ctx = this.canvasEl()?.nativeElement.getContext('2d');
    if (!ctx) return;

    this.chartRef()?.destroy();

    const chart = new Chart(ctx, {
      type: this.type(),
      data: this.data() ?? {},
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 800,
          easing: 'easeInOutQuart',
        },
        ...this.options(),
      },
    });

    this.chartRef.set(chart);
  }

  private updateChart() {
    const chart = this.chartRef();
    if (!chart) return;
    chart.data = this.data() ?? {};
    chart.options = {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 800,
        easing: 'easeInOutQuart',
      },
      ...this.options(),
    };
    chart.update('none');
  }

  constructor() {
    afterNextRender(() => this.createChart());

    effect(() => {
      this.type();
      this.data();
      this.options();
      this.updateChart();
    });
  }
}
