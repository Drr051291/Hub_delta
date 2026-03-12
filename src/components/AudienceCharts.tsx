'use client';

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

interface AudienceChartsProps {
  gender: Array<{ name: string; value: number }>;
  age: Array<{ name: string; value: number }>;
  city: Array<{ name: string; value: number }>;
  loading?: boolean;
}

const GENDER_COLORS = ['#6e8aff', '#f472b6', '#a78bfa'];

export function AudienceCharts({ gender, age, city, loading = false }: AudienceChartsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 h-64 animate-pulse"
          >
            <div className="h-4 w-24 bg-gray-100 rounded mb-4" />
            <div className="h-40 bg-gray-50 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Genero */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-base font-semibold text-gray-800 mb-4">Genero da Audiencia</h3>
        {gender.length === 0 ? (
          <p className="text-sm text-gray-400 text-center mt-8">Sem dados</p>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={gender}
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={72}
                paddingAngle={3}
                dataKey="value"
              >
                {gender.map((entry, index) => (
                  <Cell key={entry.name} fill={GENDER_COLORS[index % GENDER_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v: number) => [v.toLocaleString('pt-BR'), '']}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
        <div className="flex justify-center gap-4 mt-2">
          {gender.map((g, i) => (
            <div key={g.name} className="flex items-center gap-1 text-xs text-gray-500">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: GENDER_COLORS[i % GENDER_COLORS.length] }}
              />
              {g.name}
            </div>
          ))}
        </div>
      </div>

      {/* Faixa etaria */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-base font-semibold text-gray-800 mb-4">Faixa Etaria</h3>
        {age.length === 0 ? (
          <p className="text-sm text-gray-400 text-center mt-8">Sem dados</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={age} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: number) => [v.toLocaleString('pt-BR'), 'Seguidores']} />
              <Bar dataKey="value" fill="#6e8aff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Cidades */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-base font-semibold text-gray-800 mb-4">Top Cidades</h3>
        {city.length === 0 ? (
          <p className="text-sm text-gray-400 text-center mt-8">Sem dados</p>
        ) : (
          <div className="space-y-2 mt-1">
            {city.map((c) => {
              const max = city[0].value;
              const pct = ((c.value / max) * 100).toFixed(0);
              return (
                <div key={c.name}>
                  <div className="flex justify-between text-xs text-gray-600 mb-0.5">
                    <span className="truncate max-w-[130px]">{c.name}</span>
                    <span className="font-medium">{c.value.toLocaleString('pt-BR')}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      className="bg-gradient-to-r from-purple-400 to-blue-400 h-1.5 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
