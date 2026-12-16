"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getMovieDetails, getMovieRecommendations } from "@/lib/tmdb";
import { searchYouTubeTrailer } from "@/lib/youtube";

import { FaPlay } from "react-icons/fa";
import WatchlistFavoriteButtons from "@/components/WatchlistFavoriteButtons";
import DownloadSection from "@/components/DownloadSection";
import { useUser } from "@/lib/UserContext";
import { CastRow, DetailHero, PageLoader, PosterCard, VideoModal, btnPrimary, btnSecondary, container, formatDate, formatRuntime } from "@/components/ui";

interface MovieDetails {
  id: number;
  title: string;
  overview: string;
  release_date: string;
  vote_average: number;
  genres: { id: number; name: string }[];
  credits: {
    cast: { id: number; name: string; character?: string; profile_path: string | null }[];
  };
  videos: {
    results: { id: string; key: string; name: string; site: string; type: string }[];
  };
  poster_path: string | null;
  backdrop_path: string | null;
  runtime?: number;
  external_ids: {
    imdb_id: string | null;
  };
};

interface Recommendation {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average?: number;
}

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default function MovieDetailsPage({ params }: Props) {
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [showYouTubePlayer, setShowYouTubePlayer] = useState(false);
  const [showStreamingPlayer, setShowStreamingPlayer] = useState(false);
  const [youtubeVideoId, setYoutubeVideoId] = useState<string | null>(null);
  const [movieRecommendations, setMovieRecommendations] = useState<Recommendation[]>([]);
  const [recLoading, setRecLoading] = useState(false);
  const router = useRouter();

  const { user } = useUser();

  React.useEffect(() => {
    async function fetchDetails() {
      try {
        const unwrappedParams = await params;
        const data = await getMovieDetails(Number(unwrappedParams.id));
        setMovie(data);
      } catch (error) {
        console.error("Failed to fetch movie details", error);
      } finally {
        setLoading(false);
      }
    }
    fetchDetails();
  }, [params]);

  useEffect(() => {
    async function fetchRecommendations() {
      if (!movie) return;
      setRecLoading(true);
      try {
        const data = await getMovieRecommendations(movie.id);
        setMovieRecommendations(data.results);
      } catch (error) {
        console.error("Failed to fetch recommendations", error);
      } finally {
        setRecLoading(false);
      }
    }
    fetchRecommendations();
  }, [movie]);

  React.useEffect(() => {
    async function fetchYouTubeTrailer() {
      if (movie && !movie.videos?.results.find(
        (video) =>
          (video.site === "YouTube" || video.site === "Vimeo") &&
          (video.type === "Trailer" || video.type === "Teaser")
      )) {
        try {
          const videoId = await searchYouTubeTrailer(movie.title + " trailer");
          setYoutubeVideoId(videoId);
        } catch (error) {
          console.error("Failed to fetch YouTube trailer", error);
          setYoutubeVideoId(null);
        }
      }
    }
    fetchYouTubeTrailer();
  }, [movie]);

  if (loading) {
    return <PageLoader label="Loading movie details..." />;
  }

  if (!movie) {
    return <div className="min-h-[70vh] p-16 text-center text-red-400">Movie not found.</div>;
  }

  const trailer = movie.videos?.results.find(
    (video) =>
      (video.site === "YouTube" || video.site === "Vimeo") &&
      (video.type === "Trailer" || video.type === "Teaser")
  );

  const playerSrc = `/api/proxy-iframe?url=${encodeURIComponent(`https://vidsrc.mov/embed/movie/${movie.id}`)}`;

  const meta = [
    formatDate(movie.release_date),
    movie.vote_average ? `★ ${movie.vote_average.toFixed(1)}` : null,
    formatRuntime(movie.runtime),
    movie.genres.map((genre) => genre.name).join(", "),
  ].filter(Boolean);

  return (
    <main className="min-h-screen pb-20">
      <DetailHero backdropPath={movie.backdrop_path} onBack={() => router.back()}>
        <h1 className="text-5xl font-extrabold leading-none tracking-tight sm:text-7xl">{movie.title}</h1>
        <p className="text-sm font-medium text-zinc-400">{meta.join("  ·  ")}</p>
        <p className="text-lg leading-relaxed text-zinc-200">{movie.overview}</p>
        <div className="mt-2 flex flex-wrap gap-3">
          <button onClick={() => setShowStreamingPlayer(true)} disabled={!movie.external_ids.imdb_id} className={btnPrimary}>
            <FaPlay size={13} /> Play
          </button>
          {(trailer || youtubeVideoId) && (
            <button onClick={() => setShowYouTubePlayer(true)} className={btnSecondary}>Watch trailer</button>
          )}
        </div>
        {user ? (
          <WatchlistFavoriteButtons itemId={movie.id} itemType="movie" title={movie.title} />
        ) : (
          <p className="text-sm text-zinc-400">Please log in to add to watchlist or favorites.</p>
        )}
      </DetailHero>

      <div className={`${container} space-y-12 pt-4`}>
        <CastRow cast={movie.credits.cast} />

        {movie.external_ids.imdb_id && (
          <section>
            <h2 className="mb-5 text-xl font-semibold">Watch Now</h2>
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black">
              <iframe src={playerSrc} title={`${movie.title} Streaming Player`} className="h-full w-full border-0" allowFullScreen allow="autoplay; encrypted-media" />
              <button
                className="absolute inset-0 flex items-center justify-center bg-black/40 transition-colors hover:bg-black/20"
                onClick={() => setShowStreamingPlayer(true)}
              >
                <span className={btnPrimary}><FaPlay size={13} /> Play Movie</span>
              </button>
            </div>
          </section>
        )}

        <section>
          <h2 className="mb-5 text-xl font-semibold">You Might Also Like</h2>
          {recLoading ? (
            <p className="animate-pulse py-8 text-zinc-400">Loading...</p>
          ) : movieRecommendations.length > 0 ? (
            <div className="flex gap-4 overflow-x-auto pb-4">
              {movieRecommendations.map((rec) => (
                <div key={rec.id} className="w-36 shrink-0">
                  <PosterCard href={`/movie/${rec.id}`} title={rec.title} posterPath={rec.poster_path} date={rec.release_date} rating={rec.vote_average} />
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-zinc-400">No recommendations available.</p>
          )}
        </section>

        {movie.external_ids.imdb_id && <DownloadSection imdbId={movie.external_ids.imdb_id} />}
      </div>

      {showStreamingPlayer && (
        <VideoModal src={playerSrc} title={`${movie.title} Streaming Player`} onClose={() => setShowStreamingPlayer(false)} />
      )}

      {showYouTubePlayer && (trailer || youtubeVideoId) && (
        <VideoModal
          src={`https://www.youtube.com/embed/${trailer ? trailer.key : youtubeVideoId}`}
          title={trailer ? trailer.name : `${movie.title} Trailer`}
          onClose={() => setShowYouTubePlayer(false)}
        />
      )}
    </main>
  );
}