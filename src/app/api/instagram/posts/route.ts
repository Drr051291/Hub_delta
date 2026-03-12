import { NextRequest, NextResponse } from 'next/server';
import { getTopMedia } from '@/lib/instagram';

export async function GET(req: NextRequest) {
  const token  = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID;
  const limitParam = req.nextUrl.searchParams.get('limit') ?? '12';
  const limit = Math.min(parseInt(limitParam, 10) || 12, 50);

  if (!token || !userId) {
    return NextResponse.json(
      { error: 'Credenciais não configuradas.' },
      { status: 500 }
    );
  }

  try {
    const posts = await getTopMedia(userId, token, limit);
    return NextResponse.json({ posts });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
