import { Component, input, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { LifeOverview } from '../../../../core/models/life.model';
import { money } from '../../../../core/util/format';

interface ModuleCard {
  path: string;
  label: string;
  value: string;
  subtitle: string;
  icon: string;
}

/**
 * Life modules quick strip — clickable cards linking to each life domain.
 */
@Component({
  selector: 'app-dashboard-life-modules',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './life-modules.component.html',
  styleUrl: './life-modules.component.css',
})
export class LifeModulesComponent {
  readonly overview = input<LifeOverview | null>(null);
  protected readonly money = money;

  private static readonly BASE_MODULES: ModuleCard[] = [
    {
      path: '/health',
      label: 'Health & Wellness',
      value: '',
      subtitle: '',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />',
    },
    {
      path: '/learning',
      label: 'Learning',
      value: '',
      subtitle: '',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />',
    },
    {
      path: '/social',
      label: 'Social',
      value: '',
      subtitle: '',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.127-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.127-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />',
    },
    {
      path: '/time',
      label: 'Time Today',
      value: '',
      subtitle: '',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />',
    },
    {
      path: '/goals',
      label: 'Goals & Growth',
      value: '',
      subtitle: '',
      icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />',
    },
  ];

  protected readonly modules = computed(() => {
    const o = this.overview();
    return LifeModulesComponent.BASE_MODULES.map((m) => {
      const card = { ...m };
      switch (m.path) {
        case '/health':
          card.value = (o?.health?.workoutsCount ?? 0).toString() + ' workouts';
          card.subtitle = `${o?.health?.waterIntakeLiters ?? 0}L water · ${o?.health?.averageSleepHours ?? '—'}h sleep`;
          break;
        case '/learning':
          card.value = (o?.learning?.totalStudyMinutes ?? 0).toString() + ' min';
          card.subtitle = `${o?.learning?.booksCompleted ?? 0} books · ${o?.learning?.coursesCompleted ?? 0} courses`;
          break;
        case '/social':
          card.value = (o?.social?.totalActivities ?? 0).toString() + ' events';
          card.subtitle = `${o?.social?.familyVisits ?? 0} family visits`;
          break;
        case '/time':
          card.value = o?.time?.wakeUpTime || '—';
          card.subtitle = `Social: ${o?.time?.socialMediaMinutes ?? 0}m`;
          break;
        case '/goals':
          card.value = (o?.goals?.activeGoals ?? 0).toString() + ' active';
          card.subtitle = `${o?.goals?.achievedGoals ?? 0} achieved`;
          break;
      }
      return card;
    });
  });
}
