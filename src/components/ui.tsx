import Image from "next/image";
import Link from "next/link";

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