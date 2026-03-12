import { NextRequest, NextResponse } from 'next/server';
import { getDashboardData } from '@/lib/instagram';

export async function GET(req: NextRequest) {
  const token  = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID;
  const daysParam = req.nextUrl.searchParams.get('days') ?? '30';
  const days = Math.min(Math.max(parseInt(daysParam, 10) || 30, 7), 90);

  if (!token || !userId) {
    return NextResponse.json(
      { error: 'Variáveis de ambiente INSTAGRAM_ACCESS_TOKEN e INSTAGRAM_USER_ID não configuradas.' },
      { status: 500 }
    );
  }

  try {
    const data = await getDashboardData(userId, token, days);
    return NextResponse.json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
