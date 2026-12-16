"use client";

import { useEffect, useState } from "react";
import { getTrendingMovies } from "@/lib/tmdb";
import { PageLoader, PosterCard, container, posterGrid } from "@/components/ui";

interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average?: number;
}

export default function TrendingPage() {
  const [trending, setTrending] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTrending() {
      try {
        const data = await getTrendingMovies();
        setTrending(data.results);
      } catch (error) {
        console.error("Failed to fetch trending movies", error);
      } finally {
        setLoading(false);
      }
    }
    fetchTrending();
  }, []);

  if (loading) {
    return <PageLoader label="Loading trending movies..." />;
  }

  return (
    <main className={`${container} min-h-screen py-10`}>
      <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">Trending Movies</h1>
      {trending.length === 0 ? (
        <p className="py-16 text-center text-zinc-400">Nothing to show right now.</p>
      ) : (
        <div className={posterGrid}>
          {trending.map((item) => (
            <PosterCard
              key={item.id}
              href={`/movie/${item.id}`}
              title={item.title}
              posterPath={item.poster_path}
              date={item.release_date}
              rating={item.vote_average}
            />
          ))}
        </div>
      )}
    </main>
  );
}