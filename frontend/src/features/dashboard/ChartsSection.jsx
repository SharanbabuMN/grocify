import React from 'react';
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useDashboardOutstanding, useDashboardSales } from './services/useDashboard';

const ChartCard = ({ title, subtitle, children, loading }) => (
  <div style={{
    background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb',
    padding: '20px 22px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
  }}>
    <div style={{ marginBottom: 16 }}>
      <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#111827' }}>{title}</p>
      {subtitle && <p style={{ margin: '2px 0 0', fontSize: 12, color: '#9ca3af' }}>{subtitle}</p>}
    </div>
    {loading ? (
      <div style={{ height: 200, background: '#f8fafc', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 13 }}>
        Loading chart…
      </div>
    ) : children}
  </div>
);

const customTooltipStyle = {
  background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8,
  padding: '8px 12px', fontSize: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.10)',
};

const ChartsSection = () => {
  const { data: outstanding, isLoading: loadingOS } = useDashboardOutstanding();
  const { data: sales, isLoading: loadingSales } = useDashboardSales();

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>

      {/* Outstanding Trend */}
      <ChartCard
        title="Outstanding Trend"
        subtitle="30-day running balance"
        loading={loadingOS || !outstanding}
      >
        <div style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={outstanding} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis
                dataKey="date"
                tickFormatter={d => d?.slice(5)}
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`}
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false} tickLine={false} width={48}
              />
              <Tooltip
                contentStyle={customTooltipStyle}
                formatter={v => [`₹${Number(v).toLocaleString('en-IN')}`, 'Outstanding']}
                labelFormatter={l => `Date: ${l}`}
              />
              <Line
                type="monotone" dataKey="outstanding"
                stroke="#6366f1" strokeWidth={2.5}
                dot={false} activeDot={{ r: 4, fill: '#6366f1' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Sales vs Payments */}
      <ChartCard
        title="Sales vs Collections"
        subtitle="Monthly comparison"
        loading={loadingSales || !sales}
      >
        <div style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sales} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`}
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false} tickLine={false} width={48}
              />
              <Tooltip
                contentStyle={customTooltipStyle}
                formatter={v => `₹${Number(v).toLocaleString('en-IN')}`}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="sales" name="Sales" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="payments" name="Payments" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
};

export default ChartsSection;
