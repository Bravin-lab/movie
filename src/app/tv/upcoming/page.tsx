"use client";

import React, { useEffect, useState } from "react";
import { getUpcomingTVShows } from "@/lib/tmdb";
import { PageLoader, PosterCard, container, posterGrid } from "@/components/ui";

interface TVShow {
  id: number;
  name: string;
  poster_path: string | null;
  first_air_date: string;
  vote_average?: number;
}

export default function UpcomingTVShowsPage() {
  const [tvShows, setTVShows] = useState<TVShow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUpcoming() {
      try {
        const data = await getUpcomingTVShows();
        setTVShows(data.results);
      } catch (error) {
        console.error("Failed to fetch upcoming TV shows", error);
      } finally {
        setLoading(false);
      }
    }
    fetchUpcoming();
  }, []);

  if (loading) {
    return <PageLoader label="Loading upcoming TV shows..." />;
  }

  return (
    <main className={`${container} min-h-screen py-10`}>
      <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">Upcoming TV Shows</h1>
      {tvShows.length === 0 ? (
        <p className="py-16 text-center text-zinc-400">Nothing to show right now.</p>
      ) : (
        <div className={posterGrid}>
          {tvShows.map((item) => (
            <PosterCard
              key={item.id}
              href={`/tv/${item.id}`}
              title={item.name}
              posterPath={item.poster_path}
              date={item.first_air_date}
              rating={item.vote_average}
            />
          ))}
        </div>
      )}
    </main>
  );
}
