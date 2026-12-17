"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export const container = "mx-auto w-full max-w-6xl px-6";
export const btnPrimary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-red-600 px-7 font-semibold text-white transition hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:opacity-50";
export const btnSecondary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-6 font-semibold text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
export const inputClass =
  "w-full rounded-lg border border-white/10 bg-zinc-900 px-4 py-3 text-white placeholder-zinc-500 focus:border-white/40 focus:outline-none";
export const panel = "rounded-2xl border border-white/10 bg-zinc-900/60 p-6 sm:p-8";
export const posterGrid = "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5";

export function formatDate(date?: string) {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function formatRuntime(minutes?: number) {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  return h ? `${h}h ${minutes % 60}m` : `${minutes}m`;
}

export function PageLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-zinc-400">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-red-600" />
      <p>{label}</p>
    </div>
  );
}

interface PosterCardProps {
  href: string;
  title: string;
  posterPath: string | null;
  date?: string;
  rating?: number;
}

export function PosterCard({ href, title, posterPath, date, rating }: PosterCardProps) {
  return (
    <Link href={href} title={title} className="group block min-w-0">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-zinc-900">
        {posterPath ? (
          <Image
            src={`https://image.tmdb.org/t/p/w342${posterPath}`}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, 220px"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-500">No Image</div>
        )}
      </div>
      <p className="mt-3 truncate text-sm font-semibold text-white">{title}</p>
      <p className="text-xs text-zinc-400">
        {date ? new Date(date).getFullYear() : "N/A"}
        {rating ? ` · ★ ${rating.toFixed(1)}` : ""}
      </p>
    </Link>
  );
}

interface CastMember {
  id: number;
  name: string;
  character?: string;
  profile_path: string | null;
}

export function CastRow({ cast }: { cast: CastMember[] }) {
  return (
    <section>
      <h2 className="mb-5 text-xl font-semibold">Cast</h2>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {cast.slice(0, 12).map((person) => (
          <figure key={person.id} className="w-32 shrink-0">
            <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-zinc-900">
              {person.profile_path ? (
                <Image
                  src={`https://image.tmdb.org/t/p/w300${person.profile_path}`}
                  alt={person.name}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-zinc-500">No Image</div>
              )}
            </div>
            <figcaption className="mt-2">
              <p className="truncate text-sm font-semibold">{person.name}</p>
              <p className="truncate text-xs text-zinc-400">{person.character}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function VideoModal({ src, title, onClose }: { src: string; title: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4" onClick={onClose}>
      <div
        className="relative h-full max-h-[90vh] w-full max-w-6xl overflow-hidden rounded-2xl border border-white/10 bg-black"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close player"
          className="absolute right-3 top-3 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-2xl text-white transition hover:bg-red-600"
        >
          &times;
        </button>
        <iframe src={src} title={title} className="h-full w-full border-0" allowFullScreen allow="autoplay; encrypted-media" />
      </div>
    </div>
  );
}

export function DetailHero({ backdropPath, onBack, children }: { backdropPath: string | null; onBack: () => void; children: React.ReactNode }) {
  return (
    <section className="relative flex min-h-[80vh] items-end overflow-hidden">
      {backdropPath && (
        <div
          className="absolute inset-0 bg-cover bg-top lg:left-[15%]"
          style={{ backgroundImage: `url(https://image.tmdb.org/t/p/w1280${backdropPath})` }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0b] via-[#0a0a0b]/80 to-[#0a0a0b]/30 lg:via-[#0a0a0b] lg:via-30% lg:to-transparent lg:to-75%" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] to-transparent to-50%" />
      <button onClick={onBack} className="absolute left-6 top-20 z-20 rounded-lg border border-white/15 bg-black/40 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-black/70">
        &larr; Back
      </button>
      <div className={`${container} relative pb-10 pt-32`}>
        <div className="flex max-w-xl flex-col gap-5">{children}</div>
      </div>
    </section>
  );
}

/* ---------- Streaming servers ----------
   Add, remove or reorder servers here. Each one builds its embed link
   from the TMDB id (and the season/episode for TV shows). */
export type StreamTarget =
  | { type: "movie"; id: number }
  | { type: "tv"; id: number; season: number; episode: number };

export const streamServers: { name: string; url: (t: StreamTarget) => string; proxied?: boolean }[] = [
  {
    name: "Server 1",
    url: (t) =>
      t.type === "movie"
        ? `https://vidsrc.mov/embed/movie/${t.id}`
        : `https://vidsrc.mov/embed/tv/${t.id}/${t.season}/${t.episode}`,
  },
  {
    name: "Server 2",
    url: (t) =>
      t.type === "movie"
        ? `https://vidsrc.to/embed/movie/${t.id}`
        : `https://vidsrc.to/embed/tv/${t.id}/${t.season}/${t.episode}`,
  },
  {
    name: "Server 3",
    url: (t) =>
      t.type === "movie"
        ? `https://embed.su/embed/movie/${t.id}`
        : `https://embed.su/embed/tv/${t.id}/${t.season}/${t.episode}`,
  },
  {
    name: "Server 4",
    url: (t) =>
      t.type === "movie"
        ? `https://www.2embed.cc/embed/${t.id}`
        : `https://www.2embed.cc/embedtv/${t.id}&s=${t.season}&e=${t.episode}`,
  },
  {
    // Goes through your own /api/proxy-iframe filter. It always runs in a sandbox without
    // allow-same-origin, so the proxied page can never read your site's login session.
    name: "Server 5 (filtered)",
    proxied: true,
    url: (t) =>
      `/api/proxy-iframe?url=${encodeURIComponent(
        t.type === "movie"
          ? `https://vidsrc.mov/embed/movie/${t.id}`
          : `https://vidsrc.mov/embed/tv/${t.id}/${t.season}/${t.episode}`
      )}`,
  },
];

const proxySandbox = "allow-scripts allow-forms allow-presentation";

// Used only when "Block popups" is ticked. No allow-popups and no allow-top-navigation:
// the player cannot open new tabs or redirect your site. Many servers refuse to play with it.
const playerSandbox = "allow-scripts allow-same-origin allow-forms allow-presentation";

export function StreamModal({ target, title, onClose }: { target: StreamTarget; title: string; onClose: () => void }) {
  const [serverIndex, setServerIndex] = useState(0);
  // Off by default: most servers refuse to play inside a sandboxed frame
  const [blockPopups, setBlockPopups] = useState(false);

  // While the player is open, ask for confirmation before the page is navigated away.
  // If an ad inside the player tries to redirect this whole site, the browser shows
  // "Leave site?" and the user can press Stay.
  useEffect(() => {
    const guard = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, []);

  const server = streamServers[serverIndex];
  const src = server.url(target);
  const sandbox = server.proxied ? proxySandbox : blockPopups ? playerSandbox : undefined;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4" onClick={onClose}>
      <div
        className="relative flex h-full max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-black"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-4 py-3 pr-16">
          {streamServers.map((server, i) => (
            <button
              key={server.name}
              onClick={() => setServerIndex(i)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                i === serverIndex ? "bg-red-600 text-white" : "bg-white/10 text-zinc-300 hover:bg-white/20"
              }`}
            >
              {server.name}
            </button>
          ))}
          <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
            <input type="checkbox" checked={blockPopups} onChange={(e) => setBlockPopups(e.target.checked)} className="h-4 w-4 accent-red-600" />
            Block popups (some servers won&apos;t play)
          </label>
        </div>
        <button
          onClick={onClose}
          aria-label="Close player"
          className="absolute right-3 top-2 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-black/70 text-2xl text-white transition hover:bg-red-600"
        >
          &times;
        </button>
        <iframe
          key={`${serverIndex}-${src}-${blockPopups}`}
          src={src}
          title={title}
          sandbox={sandbox}
          className="w-full flex-1 border-0"
          allowFullScreen
          allow="autoplay; encrypted-media; fullscreen"
        />
        <p className="border-t border-white/10 px-4 py-2 text-xs text-zinc-400">
          Blank screen or error? Try another server, or untick &quot;Block popups&quot;. For fewer ads, use Brave or the uBlock Origin extension.
        </p>
      </div>
    </div>
  );
}