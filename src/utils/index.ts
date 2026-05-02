import type { CrowdLevel, HallStatus } from '@/types';

export function getCrowdLevelColor(level: CrowdLevel): string {
  const colors: Record<CrowdLevel, string> = {
    low: 'var(--color-crowd-low)',
    medium: 'var(--color-crowd-medium)',
    high: 'var(--color-crowd-high)',
    closed: 'var(--color-crowd-closed)',
  };
  return colors[level];
}

export function getCrowdLevelLabel(level: CrowdLevel): string {
  const labels: Record<CrowdLevel, string> = {
    low: '舒适',
    medium: '适中',
    high: '拥挤',
    closed: '关闭',
  };
  return labels[level];
}

export function getHallStatusColor(status: HallStatus): string {
  const colors: Record<HallStatus, string> = {
    open: 'var(--color-hall-open)',
    closed: 'var(--color-hall-closed)',
    maintenance: 'var(--color-hall-maintenance)',
  };
  return colors[status];
}

export function getHallStatusLabel(status: HallStatus): string {
  const labels: Record<HallStatus, string> = {
    open: '开放',
    closed: '关闭',
    maintenance: '维护中',
  };
  return labels[status];
}

export function getScheduleTypeLabel(type: 'tour' | 'duty' | 'rest'): string {
  const labels = {
    tour: '讲解',
    duty: '值班',
    rest: '休息',
  };
  return labels[type];
}

export function getScheduleTypeColor(type: 'tour' | 'duty' | 'rest'): string {
  const colors = {
    tour: 'var(--color-primary)',
    duty: 'var(--color-success)',
    rest: 'var(--text-muted)',
  };
  return colors[type];
}

export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours > 0 && mins > 0) {
    return `${hours}小时${mins}分钟`;
  } else if (hours > 0) {
    return `${hours}小时`;
  } else {
    return `${mins}分钟`;
  }
}

export function calculateCrowdLevel(current: number, max: number, status: HallStatus): CrowdLevel {
  if (status !== 'open') return 'closed';
  
  const ratio = current / max;
  if (ratio >= 1) return 'high';
  if (ratio >= 0.6) return 'medium';
  return 'low';
}
