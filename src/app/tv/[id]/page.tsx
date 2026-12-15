"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getTVShowDetails, getTVShowSeasonDetails, getTVShowRecommendations, Episode } from "@/lib/tmdb";
import { searchYouTubeTrailer } from "@/lib/youtube";

import { FaPlay } from "react-icons/fa";
import WatchlistFavoriteButtons from "@/components/WatchlistFavoriteButtons";
import { useUser } from "@/lib/UserContext";
import { CastRow, DetailHero, PageLoader, PosterCard, VideoModal, btnPrimary, btnSecondary, container, formatDate, inputClass } from "@/components/ui";

interface TVShowDetails {
  id: number;
  name: string;
  overview: string;
  first_air_date: string;
  vote_average: number;
  genres: { id: number; name: string }[];
  credits: {
    cast: { id: number; name: string; character?: string; profile_path: string | null }[];
  };
  poster_path: string | null;
  backdrop_path: string | null;
  seasons?: {
    season_number: number;
    name: string;
  }[];
}

interface TVRecommendation {
  id: number;
  name: string;
  poster_path: string | null;
  first_air_date: string;
  vote_average?: number;
}

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default function TVShowDetailsPage({ params }: Props) {
  const unwrappedParams = React.use(params);
  const [tvShow, setTVShow] = useState<TVShowDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [showStreamingPlayer, setShowStreamingPlayer] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState<number | null>(null);

  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [selectedEpisode, setSelectedEpisode] = useState<number | null>(null);
  const router = useRouter();

  const [youtubeVideoId, setYoutubeVideoId] = React.useState<string | null>(null);
  const [showYouTubePlayer, setShowYouTubePlayer] = React.useState(false);
  const [tvRecommendations, setTvRecommendations] = useState<TVRecommendation[]>([]);
  const [recLoading, setRecLoading] = useState(false);

  const { user } = useUser();

  useEffect(() => {
    async function fetchDetails() {
      try {
        const data = await getTVShowDetails(Number(unwrappedParams.id));
        const tvShowDetails: TVShowDetails = {
          ...data,
          genres: (data as unknown as TVShowDetails).genres || [],
          seasons: (data as unknown as TVShowDetails).seasons || [],
        };
        setTVShow(tvShowDetails);
        if (tvShowDetails.seasons && tvShowDetails.seasons.length > 0) {
          setSelectedSeason(tvShowDetails.seasons[0].season_number);
        }
      } catch (error) {
        console.error("Failed to fetch TV show details", error);
      } finally {
        setLoading(false);
      }
    }
    fetchDetails();
  }, [unwrappedParams.id]);

  useEffect(() => {
    async function fetchRecommendations() {
      if (!tvShow) return;
      setRecLoading(true);
      try {
        const data = await getTVShowRecommendations(tvShow.id);
        setTvRecommendations(data.results);
      } catch (error) {
        console.error("Failed to fetch TV recommendations", error);
      } finally {
        setRecLoading(false);
      }
    }
    fetchRecommendations();
  }, [tvShow]);

  useEffect(() => {
    async function fetchYouTubeTrailer() {
      if (tvShow && !youtubeVideoId) {
        try {
          const videoId = await searchYouTubeTrailer(tvShow.name + " trailer");
          setYoutubeVideoId(videoId);
        } catch (error) {
          console.error("Failed to fetch YouTube trailer", error);
          setYoutubeVideoId(null);
        }
      }
    }
    fetchYouTubeTrailer();
  }, [tvShow, youtubeVideoId]);

  useEffect(() => {
    async function fetchEpisodes() {
      if (selectedSeason !== null && tvShow) {
        try {
          const seasonData = await getTVShowSeasonDetails(tvShow.id, selectedSeason);
          setEpisodes(seasonData.episodes || []);
          if (seasonData.episodes && seasonData.episodes.length > 0) {
            setSelectedEpisode(seasonData.episodes[0].episode_number);
          }
        } catch (error) {
          console.error("Failed to fetch season episodes", error);
          setEpisodes([]);
          setSelectedEpisode(null);
        }
      }
    }
    fetchEpisodes();
  }, [selectedSeason, tvShow]);

  if (loading) {
    return <PageLoader label="Loading TV show details..." />;
  }

  if (!tvShow) {
    return <div className="min-h-[70vh] p-16 text-center text-red-400">TV show not found.</div>;
  }

  const canPlay = selectedSeason !== null && selectedEpisode !== null;
  const playerSrc = `/api/proxy-iframe?url=${encodeURIComponent(`https://vidsrc.mov/embed/tv/${tvShow.id}/${selectedSeason}/${selectedEpisode}`)}`;

  const meta = [
    formatDate(tvShow.first_air_date),
    tvShow.vote_average ? `★ ${tvShow.vote_average.toFixed(1)}` : null,
    tvShow.genres.map((genre) => genre.name).join(", "),
  ].filter(Boolean);

  return (
    <main className="min-h-screen pb-20">
      <DetailHero backdropPath={tvShow.backdrop_path} onBack={() => router.back()}>
        <h1 className="text-5xl font-extrabold leading-none tracking-tight sm:text-7xl">{tvShow.name}</h1>
        <p className="text-sm font-medium text-zinc-400">{meta.join("  ·  ")}</p>
        <p className="text-lg leading-relaxed text-zinc-200">{tvShow.overview}</p>
        <div className="mt-2 flex flex-wrap gap-3">
          <button onClick={() => setShowStreamingPlayer(true)} disabled={!canPlay} className={btnPrimary}>
            <FaPlay size={13} /> Play
          </button>
          {youtubeVideoId && (
            <button onClick={() => setShowYouTubePlayer(true)} className={btnSecondary}>Watch trailer</button>
          )}
        </div>
        {user ? (
          <WatchlistFavoriteButtons itemId={tvShow.id} itemType="tv" title={tvShow.name} />
        ) : (
          <p className="text-sm text-zinc-400">Please log in to add to watchlist or favorites.</p>
        )}
      </DetailHero>

      <div className={`${container} space-y-12 pt-4`}>
        {tvShow.seasons && tvShow.seasons.length > 0 && (
          <section className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-zinc-400">
              Season
              <select className={`${inputClass} mt-2`} value={selectedSeason ?? ""} onChange={(e) => setSelectedSeason(Number(e.target.value))}>
                {tvShow.seasons.map((season) => (
                  <option key={season.season_number} value={season.season_number}>{season.name}</option>
                ))}
              </select>
            </label>
            {episodes.length > 0 && (
              <label className="text-sm font-medium text-zinc-400">
                Episode
                <select className={`${inputClass} mt-2`} value={selectedEpisode ?? ""} onChange={(e) => setSelectedEpisode(Number(e.target.value))}>
                  {episodes.map((episode) => (
                    <option key={episode.id} value={episode.episode_number}>
                      Episode {episode.episode_number}: {episode.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </section>
        )}

        {canPlay && (
          <section>
            <h2 className="mb-5 text-xl font-semibold">Watch Now</h2>
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black">
              <iframe src={playerSrc} title={`Episode ${selectedEpisode} Player`} className="h-full w-full border-0" allowFullScreen allow="autoplay; encrypted-media" />
              <button
                className="absolute inset-0 flex items-center justify-center bg-black/40 transition-colors hover:bg-black/20"
                onClick={() => setShowStreamingPlayer(true)}
              >
                <span className={btnPrimary}><FaPlay size={13} /> Play Episode</span>
              </button>
            </div>
          </section>
        )}

        <CastRow cast={tvShow.credits.cast} />

        <section>
          <h2 className="mb-5 text-xl font-semibold">You Might Also Like</h2>
          {recLoading ? (
            <p className="animate-pulse py-8 text-zinc-400">Loading...</p>
          ) : tvRecommendations.length > 0 ? (
            <div className="flex gap-4 overflow-x-auto pb-4">
              {tvRecommendations.map((rec) => (
                <div key={rec.id} className="w-36 shrink-0">
                  <PosterCard href={`/tv/${rec.id}`} title={rec.name} posterPath={rec.poster_path} date={rec.first_air_date} rating={rec.vote_average} />
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-zinc-400">No recommendations available.</p>
          )}
        </section>
      </div>

      {showStreamingPlayer && canPlay && (
        <VideoModal src={playerSrc} title={`Episode ${selectedEpisode} Player`} onClose={() => setShowStreamingPlayer(false)} />
      )}

      {showYouTubePlayer && youtubeVideoId && (
        <VideoModal src={`https://www.youtube.com/embed/${youtubeVideoId}`} title={`${tvShow.name} Trailer`} onClose={() => setShowYouTubePlayer(false)} />
      )}
    </main>
  );
}
