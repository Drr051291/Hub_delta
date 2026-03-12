'use client';

import { ReactNode } from 'react';
import clsx from 'clsx';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: number;       // percentual (+/-) vs período anterior
  icon: ReactNode;
  color?: 'blue' | 'purple' | 'green' | 'orange' | 'pink';
  loading?: boolean;
}

const colorMap = {
  blue:   'from-blue-500 to-blue-600',
  purple: 'from-purple-500 to-purple-600',
  green:  'from-emerald-500 to-emerald-600',
  orange: 'from-orange-400 to-orange-500',
  pink:   'from-pink-500 to-rose-500',
};

export function MetricCard({
  title,
  value,
  subtitle,
  trend,
  icon,
  color = 'blue',
  loading = false,
}: MetricCardProps) {
  const trendPositive = trend !== undefined && trend >= 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">{title}</span>
        <div
          className={clsx(
            'w-10 h-10 rounded-xl flex items-center justify-center text-white bg-gradient-to-br',
            colorMap[color]
          )}
        >
          {icon}
        </div>
      </div>

      {loading ? (
        <div className="h-8 w-32 bg-gray-100 animate-pulse rounded-lg" />
      ) : (
        <div>
          <p className="text-3xl font-bold text-gray-900 tracking-tight">
            {typeof value === 'number' ? value.toLocaleString('pt-BR') : value}
          </p>
          {subtitle && (
            <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>
          )}
        </div>
      )}

      {trend !== undefined && !loading && (
        <div
          className={clsx(
            'flex items-center gap-1 text-sm font-medium',
            trendPositive ? 'text-emerald-600' : 'text-red-500'
          )}
        >
          <span>{trendPositive ? '▲' : '▼'}</span>
          <span>
            {Math.abs(trend).toFixed(1)}% vs período anterior
          </span>
        </div>
      )}
    </div>
  );
}
