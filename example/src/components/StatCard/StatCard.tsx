import React from 'react';

export interface StatCardProps {
  className?: string;
  label: string;
  value: string;
  trend: string;
  delay?: number;
}

export const StatCard = ({ className = '', label, value, trend, delay = 1 }: StatCardProps) => {
  return (
    <div className={`stat-card glass-panel animate-slide-up animate-delay-${delay} ${className}`.trim()}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-trend">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
          <polyline points="16 7 22 7 22 13"></polyline>
        </svg>
        {trend}
      </div>
    </div>
  );
};
