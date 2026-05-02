import React from 'react';
import './StatCard.scss';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isUp: boolean;
  };
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  subtitle?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  trend,
  color = 'primary',
  subtitle,
}) => {
  const colorClass = `stat-card--${color}`;

  return (
    <div className={`stat-card card ${colorClass}`}>
      <div className="stat-card__header">
        <span className="stat-card__title">{title}</span>
        {icon && <span className="stat-card__icon">{icon}</span>}
      </div>
      
      <div className="stat-card__value text-number">
        {value}
      </div>
      
      <div className="stat-card__footer">
        {trend && (
          <span className={`stat-card__trend ${trend.isUp ? 'stat-card__trend--up' : 'stat-card__trend--down'}`}>
            <span className="stat-card__trend-icon">
              {trend.isUp ? '↑' : '↓'}
            </span>
            {Math.abs(trend.value)}%
          </span>
        )}
        {subtitle && (
          <span className="stat-card__subtitle">{subtitle}</span>
        )}
      </div>
    </div>
  );
};
