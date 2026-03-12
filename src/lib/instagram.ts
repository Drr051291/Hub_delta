/**
 * Instagram Graph API — Delta Global
 * Integração com métricas orgânicas via User Access Token
 */

const BASE_URL = 'https://graph.facebook.com/v19.0';

export interface IGAccountInfo {
  id: string;
  name: string;
  username: string;
  profile_picture_url: string;
  biography: string;
  website: string;
  followers_count: number;
  follows_count: number;
  media_count: number;
}

export interface IGInsight {
  name: string;
  period: string;
  values: Array<{ value: number; end_time: string }>;
  title: string;
  description: string;
  id: string;
}

export interface IGMedia {
  id: string;
  caption?: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM' | 'REEL';
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
  timestamp: string;
  like_count: number;
  comments_count: number;
  insights?: {
    reach: number;
    impressions: number;
    saved: number;
    shares: number;
    engagement: number;
  };
}

export interface IGDashboardData {
  account: IGAccountInfo;
  periodInsights: {
    impressions: number[];
    reach: number[];
    profileViews: number[];
    websiteClicks: number[];
    followerCount: number[];
    dates: string[];
  };
  topPosts: IGMedia[];
  audienceCity: Array<{ name: string; value: number }>;
  audienceGender: Array<{ name: string; value: number }>;
  audienceAge: Array<{ name: string; value: number }>;
  summary: {
    totalImpressions: number;
    totalReach: number;
    avgEngagementRate: number;
    followerGrowth: number;
    totalWebsiteClicks: number;
    totalProfileViews: number;
  };
}

async function igFetch<T>(path: string, token: string): Promise<T> {
  const url = `${BASE_URL}${path}${path.includes('?') ? '&' : '?'}access_token=${token}`;
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      `Instagram API error ${res.status}: ${err?.error?.message ?? res.statusText}`
    );
  }
  return res.json() as Promise<T>;
}

function buildDateRange(days: number): { since: number; until: number } {
  const until = Math.floor(Date.now() / 1000);
  const since = until - days * 24 * 60 * 60;
  return { since, until };
}

export async function getAccountInfo(
  userId: string,
  token: string
): Promise<IGAccountInfo> {
  return igFetch<IGAccountInfo>(
    `/${userId}?fields=id,name,username,profile_picture_url,biography,website,followers_count,follows_count,media_count`,
    token
  );
}

export async function getAccountInsights(
  userId: string,
  token: string,
  days = 30
): Promise<IGInsight[]> {
  const { since, until } = buildDateRange(days);
  const metrics = [
    'impressions',
    'reach',
    'profile_views',
    'website_clicks',
    'follower_count',
  ].join(',');

  const data = await igFetch<{ data: IGInsight[] }>(
    `/${userId}/insights?metric=${metrics}&period=day&since=${since}&until=${until}`,
    token
  );
  return data.data;
}

export async function getAudienceInsights(
  userId: string,
  token: string
): Promise<IGInsight[]> {
  const metrics = [
    'audience_city',
    'audience_gender_age',
    'audience_country',
  ].join(',');

  const data = await igFetch<{ data: IGInsight[] }>(
    `/${userId}/insights?metric=${metrics}&period=lifetime`,
    token
  );
  return data.data;
}

export async function getTopMedia(
  userId: string,
  token: string,
  limit = 12
): Promise<IGMedia[]> {
  const fields =
    'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count';

  const data = await igFetch<{ data: IGMedia[] }>(
    `/${userId}/media?fields=${fields}&limit=${limit}`,
    token
  );

  // Busca insights por post
  const withInsights = await Promise.all(
    data.data.map(async (post) => {
      try {
        const insightsData = await igFetch<{ data: IGInsight[] }>(
          `/${post.id}/insights?metric=reach,impressions,saved,shares,engagement`,
          token
        );
        const map: Record<string, number> = {};
        insightsData.data.forEach((i) => {
          map[i.name] =
            Array.isArray(i.values) && i.values.length > 0
              ? (i.values[i.values.length - 1].value as number)
              : 0;
        });
        return {
          ...post,
          insights: {
            reach: map['reach'] ?? 0,
            impressions: map['impressions'] ?? 0,
            saved: map['saved'] ?? 0,
            shares: map['shares'] ?? 0,
            engagement: map['engagement'] ?? 0,
          },
        };
      } catch {
        return post;
      }
    })
  );

  return withInsights.sort(
    (a, b) => (b.insights?.engagement ?? 0) - (a.insights?.engagement ?? 0)
  );
}

function extractSeriesFromInsight(
  insights: IGInsight[],
  metricName: string
): { values: number[]; dates: string[] } {
  const insight = insights.find((i) => i.name === metricName);
  if (!insight) return { values: [], dates: [] };
  return {
    values: insight.values.map((v) => v.value),
    dates: insight.values.map((v) =>
      new Date(v.end_time).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      })
    ),
  };
}

export async function getDashboardData(
  userId: string,
  token: string,
  days = 30
): Promise<IGDashboardData> {
  const [account, insights, audience, topPosts] = await Promise.all([
    getAccountInfo(userId, token),
    getAccountInsights(userId, token, days),
    getAudienceInsights(userId, token).catch(() => [] as IGInsight[]),
    getTopMedia(userId, token, 12),
  ]);

  const impressionsSeries = extractSeriesFromInsight(insights, 'impressions');
  const reachSeries       = extractSeriesFromInsight(insights, 'reach');
  const profileViewsSeries = extractSeriesFromInsight(insights, 'profile_views');
  const websiteClicksSeries = extractSeriesFromInsight(insights, 'website_clicks');
  const followerCountSeries = extractSeriesFromInsight(insights, 'follower_count');

  // Totais
  const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0);
  const totalImpressions   = sum(impressionsSeries.values);
  const totalReach         = sum(reachSeries.values);
  const totalWebsiteClicks = sum(websiteClicksSeries.values);
  const totalProfileViews  = sum(profileViewsSeries.values);

  const followerArr = followerCountSeries.values;
  const followerGrowth =
    followerArr.length >= 2
      ? followerArr[followerArr.length - 1] - followerArr[0]
      : 0;

  const totalEngagement = sum(
    topPosts.map((p) => p.insights?.engagement ?? p.like_count + p.comments_count)
  );
  const avgEngagementRate =
    account.followers_count > 0
      ? (totalEngagement / topPosts.length / account.followers_count) * 100
      : 0;

  // Audience breakdown
  const genderAgeInsight = audience.find((i) => i.name === 'audience_gender_age');
  const audienceGender: Array<{ name: string; value: number }> = [];
  const audienceAge: Array<{ name: string; value: number }> = [];

  if (genderAgeInsight?.values?.[0]?.value) {
    const raw = genderAgeInsight.values[0].value as unknown as Record<string, number>;
    const genderMap: Record<string, number> = {};
    const ageMap: Record<string, number> = {};
    Object.entries(raw).forEach(([key, val]) => {
      const [gender, age] = key.split('.');
      genderMap[gender] = (genderMap[gender] ?? 0) + val;
      ageMap[age]       = (ageMap[age] ?? 0) + val;
    });
    Object.entries(genderMap).forEach(([name, value]) =>
      audienceGender.push({ name: name === 'M' ? 'Masculino' : name === 'F' ? 'Feminino' : 'Outros', value })
    );
    Object.entries(ageMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([name, value]) => audienceAge.push({ name, value }));
  }

  const cityInsight = audience.find((i) => i.name === 'audience_city');
  const audienceCity: Array<{ name: string; value: number }> = [];
  if (cityInsight?.values?.[0]?.value) {
    const raw = cityInsight.values[0].value as unknown as Record<string, number>;
    Object.entries(raw)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .forEach(([name, value]) => audienceCity.push({ name, value }));
  }

  return {
    account,
    periodInsights: {
      impressions:   impressionsSeries.values,
      reach:         reachSeries.values,
      profileViews:  profileViewsSeries.values,
      websiteClicks: websiteClicksSeries.values,
      followerCount: followerCountSeries.values,
      dates:         impressionsSeries.dates,
    },
    topPosts,
    audienceCity,
    audienceGender,
    audienceAge,
    summary: {
      totalImpressions,
      totalReach,
      avgEngagementRate,
      followerGrowth,
      totalWebsiteClicks,
      totalProfileViews,
    },
  };
}
