'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface DailyPoint {
  date: string;
  label: string;
  value: number;
}

interface BarPoint {
  label: string;
  value: number;
}

export function SimpleLineChart({
  title,
  subtitle,
  data,
  valuePrefix = '',
  valueLabel,
  summary,
}: {
  title: string;
  subtitle: string;
  data: DailyPoint[];
  valuePrefix?: string;
  valueLabel: string;
  summary: string;
}) {
  return (
    <div className="rounded-[4px] border border-border bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
        <span className="font-mono text-xs text-muted">{subtitle}</span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
          >
            <CartesianGrid stroke="#E4E2DA" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: '#43493B' }}
              tickLine={false}
              axisLine={{ stroke: '#C4C9B7' }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#43493B' }}
              tickLine={false}
              axisLine={false}
              width={48}
              tickFormatter={(v: number) => `${valuePrefix}${v}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #C4C9B7',
                borderRadius: '4px',
                fontSize: '12px',
              }}
              formatter={(val) => [`${valuePrefix}${val ?? 0}`, valueLabel]}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#2A4900"
              strokeWidth={2}
              dot={{ r: 3, fill: '#2A4900' }}
              activeDot={{ r: 5, fill: '#A53C19' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-xs text-muted">{summary}</p>
    </div>
  );
}

export function SimpleBarChart({
  title,
  subtitle,
  data,
  valuePrefix = '',
  valueLabel,
  summary,
}: {
  title: string;
  subtitle: string;
  data: BarPoint[];
  valuePrefix?: string;
  valueLabel: string;
  summary: string;
}) {
  return (
    <div className="rounded-[4px] border border-border bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
        <span className="font-mono text-xs text-muted">{subtitle}</span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
          >
            <CartesianGrid stroke="#E4E2DA" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: '#43493B' }}
              tickLine={false}
              axisLine={{ stroke: '#C4C9B7' }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#43493B' }}
              tickLine={false}
              axisLine={false}
              width={40}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #C4C9B7',
                borderRadius: '4px',
                fontSize: '12px',
              }}
              formatter={(val) => [`${valuePrefix}${val ?? 0}`, valueLabel]}
            />
            <Bar
              dataKey="value"
              fill="#2A4900"
              radius={[4, 4, 0, 0]}
              maxBarSize={44}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-xs text-muted">{summary}</p>
    </div>
  );
}
