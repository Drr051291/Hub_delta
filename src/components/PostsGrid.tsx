'use client';

import { IGMedia } from '@/lib/instagram';
import Image from 'next/image';

interface PostsGridProps {
  posts: IGMedia[];
  loading?: boolean;
}

const mediaTypeLabel: Record<IGMedia['media_type'], string> = {
  IMAGE:          'Foto',
  VIDEO:          'Video',
  CAROUSEL_ALBUM: 'Carrossel',
  REEL:           'Reel',
};

const mediaTypeBadge: Record<IGMedia['media_type'], string> = {
  IMAGE:          'bg-blue-100 text-blue-700',
  VIDEO:          'bg-purple-100 text-purple-700',
  CAROUSEL_ALBUM: 'bg-orange-100 text-orange-700',
  REEL:           'bg-pink-100 text-pink-700',
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function PostsGrid({ posts, loading = false }: PostsGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="bg-gray-100 rounded-2xl aspect-square animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (!posts.length) {
    return (
      <p className="text-sm text-gray-400 text-center py-10">
        Nenhuma publicacao encontrada.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {posts.map((post) => {
        const thumbUrl = post.thumbnail_url ?? post.media_url;
        const engagement =
          post.insights?.engagement ?? post.like_count + post.comments_count;

        return (
          <a
            key={post.id}
            href={post.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow"
          >
            {/* Thumbnail */}
            <div className="aspect-square relative bg-gray-100">
              {thumbUrl ? (
                <Image
                  src={thumbUrl}
                  alt={post.caption?.slice(0, 60) ?? 'Post Instagram'}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl">
                  &#128247;
                </div>
              )}

              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                <div className="flex gap-3 text-white text-sm font-medium">
                  <span>&#10084; {post.like_count.toLocaleString('pt-BR')}</span>
                  <span>&#128172; {post.comments_count.toLocaleString('pt-BR')}</span>
                </div>
                {post.insights && (
                  <div className="flex gap-3 text-white/80 text-xs mt-1">
                    <span>Alcance: {post.insights.reach.toLocaleString('pt-BR')}</span>
                    <span>Salvo: {post.insights.saved.toLocaleString('pt-BR')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-3">
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${mediaTypeBadge[post.media_type]}`}
                >
                  {mediaTypeLabel[post.media_type]}
                </span>
                <span className="text-xs text-gray-400">{formatDate(post.timestamp)}</span>
              </div>
              <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                {post.caption ?? '—'}
              </p>
              <div className="mt-2 flex items-center gap-1 text-xs font-semibold text-purple-600">
                <span>Eng:</span>
                <span>{engagement.toLocaleString('pt-BR')}</span>
              </div>
            </div>
          </a>
        );
      })}
    </div>
  );
}
