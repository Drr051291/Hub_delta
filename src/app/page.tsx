'use client';

import { useEffect, useState, useCallback } from 'react';
import { IGDashboardData } from '@/lib/instagram';
import { MetricCard } from '@/components/MetricCard';
import { EngagementChart } from '@/components/EngagementChart';
import { AudienceCharts } from '@/components/AudienceCharts';
import { PostsGrid } from '@/components/PostsGrid';

type Period = 7 | 30 | 90;

const PERIOD_LABELS: Record<Period, string> = {
  7:  'Últimos 7 dias',
  30: 'Últimos 30 dias',
  90: 'Últimos 90 dias',
};

// Ícones inline simples (SVG)
const Icons = {
  followers: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  impressions: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  ),
  reach: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  engagement: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  ),
  profile: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  website: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  ),
  refresh: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    </svg>
  ),
};

export default function DashboardPage() {
  const [data, setData]       = useState<IGDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [period, setPeriod]   = useState<Period>(30);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/instagram/dashboard?days=${period}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `Erro ${res.status}`);
      }
      const json: IGDashboardData = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Monta dados para o gráfico de área
  const chartData = data
    ? data.periodInsights.dates.map((date, i) => ({
        date,
        impressions:   data.periodInsights.impressions[i]   ?? 0,
        reach:         data.periodInsights.reach[i]         ?? 0,
        profileViews:  data.periodInsights.profileViews[i]  ?? 0,
      }))
    : [];

  const followerArr = data?.periodInsights.followerCount ?? [];
  const followerGrowthPct =
    followerArr.length >= 2 && followerArr[0] > 0
      ? ((followerArr[followerArr.length - 1] - followerArr[0]) / followerArr[0]) * 100
      : undefined;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Header ── */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo Delta Global */}
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-delta-600 to-delta-800 flex items-center justify-center text-white font-bold text-base select-none">
              DG
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900 leading-tight">Delta Global</p>
              <p className="text-xs text-gray-400 leading-tight">Instagram Analytics</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Seletor de período */}
            <div className="flex rounded-lg border border-gray-200 overflow-hidden text-sm">
              {([7, 30, 90] as Period[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 font-medium transition-colors ${
                    period === p
                      ? 'bg-delta-600 text-white'
                      : 'bg-white text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {p}d
                </button>
              ))}
            </div>

            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 border border-gray-200 rounded-lg px-3 py-1.5 bg-white hover:bg-gray-50 transition disabled:opacity-50"
            >
              <span className={loading ? 'animate-spin' : ''}>{Icons.refresh}</span>
              Atualizar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ── Erro ── */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm flex items-start gap-3">
            <span className="text-red-400 mt-0.5">&#9888;</span>
            <div>
              <p className="font-semibold">Erro ao carregar métricas</p>
              <p className="text-red-600/80 mt-0.5">{error}</p>
              <p className="mt-2 text-xs text-red-500">
                Verifique se <code className="bg-red-100 px-1 rounded">INSTAGRAM_ACCESS_TOKEN</code> e{' '}
                <code className="bg-red-100 px-1 rounded">INSTAGRAM_USER_ID</code> estão configurados no{' '}
                <code className="bg-red-100 px-1 rounded">.env.local</code>.
              </p>
            </div>
          </div>
        )}

        {/* ── Perfil resumo ── */}
        {data && (
          <div className="flex items-center gap-4 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            {data.account.profile_picture_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.account.profile_picture_url}
                alt={data.account.username}
                className="w-16 h-16 rounded-full object-cover border-2 border-gray-100"
              />
            )}
            <div>
              <p className="text-lg font-bold text-gray-900">@{data.account.username}</p>
              <p className="text-sm text-gray-500">{data.account.name}</p>
              {data.account.biography && (
                <p className="text-xs text-gray-400 mt-1 max-w-xl line-clamp-1">{data.account.biography}</p>
              )}
            </div>
            <div className="ml-auto text-right hidden sm:block">
              <p className="text-xs text-gray-400">{PERIOD_LABELS[period]}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {data.account.media_count.toLocaleString('pt-BR')} publicações
              </p>
            </div>
          </div>
        )}

        {/* ── KPI Cards ── */}
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
            Resumo do Período
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <MetricCard
              title="Seguidores"
              value={data?.account.followers_count ?? 0}
              trend={followerGrowthPct}
              icon={Icons.followers}
              color="blue"
              loading={loading}
            />
            <MetricCard
              title="Impressões"
              value={data?.summary.totalImpressions ?? 0}
              subtitle="total no período"
              icon={Icons.impressions}
              color="purple"
              loading={loading}
            />
            <MetricCard
              title="Alcance"
              value={data?.summary.totalReach ?? 0}
              subtitle="contas únicas"
              icon={Icons.reach}
              color="pink"
              loading={loading}
            />
            <MetricCard
              title="Tx. Engajamento"
              value={data ? `${data.summary.avgEngagementRate.toFixed(2)}%` : '—'}
              subtitle="média por post"
              icon={Icons.engagement}
              color="orange"
              loading={loading}
            />
            <MetricCard
              title="Vis. Perfil"
              value={data?.summary.totalProfileViews ?? 0}
              subtitle="visitas ao perfil"
              icon={Icons.profile}
              color="green"
              loading={loading}
            />
            <MetricCard
              title="Cliques no Site"
              value={data?.summary.totalWebsiteClicks ?? 0}
              subtitle="via bio"
              icon={Icons.website}
              color="blue"
              loading={loading}
            />
          </div>
        </section>

        {/* ── Gráfico de série temporal ── */}
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
            Desempenho Diário
          </h2>
          <EngagementChart data={chartData} loading={loading} />
        </section>

        {/* ── Audiência ── */}
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
            Audiência
          </h2>
          <AudienceCharts
            gender={data?.audienceGender ?? []}
            age={data?.audienceAge ?? []}
            city={data?.audienceCity ?? []}
            loading={loading}
          />
        </section>

        {/* ── Top Posts ── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
              Top Posts por Engajamento
            </h2>
            {data && (
              <span className="text-xs text-gray-400">
                {data.topPosts.length} publicações analisadas
              </span>
            )}
          </div>
          <PostsGrid posts={data?.topPosts ?? []} loading={loading} />
        </section>

        {/* ── Footer ── */}
        <footer className="text-center text-xs text-gray-300 pb-6">
          Delta Global · Instagram Analytics · Dados via Instagram Graph API v19
        </footer>
      </main>
    </div>
  );
}
