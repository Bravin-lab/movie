"use client";

import { useEffect, useState } from "react";
import { getUpcomingMovies } from "@/lib/tmdb";
import { PageLoader, PosterCard, container, posterGrid } from "@/components/ui";

interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average?: number;
}

export default function UpcomingPage() {
  const [upcoming, setUpcoming] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUpcoming() {
      try {
        const data = await getUpcomingMovies();
        setUpcoming(data.results);
      } catch (error) {
        console.error("Failed to fetch upcoming movies", error);
      } finally {
        setLoading(false);
      }
    }
    fetchUpcoming();
  }, []);

  if (loading) {
    return <PageLoader label="Loading upcoming movies..." />;
  }

  return (
    <main className={`${container} min-h-screen py-10`}>
      <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">Upcoming Movies</h1>
      {upcoming.length === 0 ? (
        <p className="py-16 text-center text-zinc-400">Nothing to show right now.</p>
      ) : (
        <div className={posterGrid}>
          {upcoming.map((item) => (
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
