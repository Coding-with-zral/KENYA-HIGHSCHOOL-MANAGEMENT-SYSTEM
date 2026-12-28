'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const PATHWAY_COLORS = ['#2563eb', '#059669', '#f59e0b'];
const COMPETENCY_COLORS: Record<string, string> = {
  EE: '#16a34a',
  ME: '#2563eb',
  AE: '#eab308',
  BE: '#dc2626',
};
const FINANCE_COLORS = ['#16a34a', '#2563eb', '#6366f1', '#f59e0b'];

export function GradeEnrollmentChart({ data }: { data: { grade: string; learners: number; level: string }[] }) {
  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.4} />
          <XAxis dataKey="grade" tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
          <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
          <Bar dataKey="learners" radius={[8, 8, 0, 0]}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.level === 'Junior School' ? '#0d9488' : '#4338ca'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PathwayDonutChart({ data }: { data: { name: string; value: number }[] }) {
  const hasData = data.some((d) => d.value > 0);
  if (!hasData) return <p className="text-sm text-slate-400 py-12 text-center">No Senior School learners assigned yet.</p>;
  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={52}
            outerRadius={82}
            paddingAngle={3}
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={PATHWAY_COLORS[idx % PATHWAY_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CompetencyBarChart({ data }: { data: { code: string; count: number }[] }) {
  return (
    <div className="w-full h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.4} />
          <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
          <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
          <Bar dataKey="count" radius={[8, 8, 0, 0]}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={COMPETENCY_COLORS[entry.code] || '#4338ca'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FinanceMethodChart({ data }: { data: { method: string; amount: number }[] }) {
  const hasData = data.some((d) => d.amount > 0);
  if (!hasData) return <p className="text-sm text-slate-400 py-10 text-center">No fee payments logged yet.</p>;
  return (
    <div className="w-full h-56">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="amount" nameKey="method" cx="50%" cy="50%" outerRadius={78} paddingAngle={2}>
            {data.map((_, idx) => (
              <Cell key={idx} fill={FINANCE_COLORS[idx % FINANCE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(val: unknown) => `KES ${Number(val).toLocaleString()}`}
            contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
