"use client";

import { useEffect, useState } from "react";
import * as tmdb from "@/lib/tmdb";
import { PageLoader, PosterCard, container, posterGrid } from "@/components/ui";

interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average?: number;
}

export default function PopularPage() {
  const [popular, setPopular] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPopular() {
      try {
        const data = await tmdb.getPopularMovies();
        console.log("Fetched popular movies data:", data);
        setPopular(data.results);
      } catch (error) {
        console.error("Failed to fetch popular movies", error);
      } finally {
        setLoading(false);
      }
    }
    fetchPopular();
  }, []);

  if (loading) {
    return <PageLoader label="Loading popular movies..." />;
  }

  return (
    <main className={`${container} min-h-screen py-10`}>
      <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">Popular Movies</h1>
      {popular.length === 0 ? (
        <p className="py-16 text-center text-zinc-400">Nothing to show right now.</p>
      ) : (
        <div className={posterGrid}>
          {popular.map((item) => (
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
