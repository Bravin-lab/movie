"use client";

import React, { useEffect, useState } from "react";
import { getTrendingTVShows, searchTVShows } from "@/lib/tmdb";
import { FiSearch, FiX } from "react-icons/fi";
import { PageLoader, PosterCard, btnPrimary, container, inputClass, posterGrid } from "@/components/ui";

interface TVShow {
  id: number;
  name: string;
  poster_path: string | null;
  first_air_date: string;
  vote_average?: number;
}

export default function TrendingTVShowsPage() {
  const [tvShows, setTVShows] = useState<TVShow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    async function fetchTrending() {
      try {
        const data = await getTrendingTVShows();
        setTVShows(data.results);
      } catch (error) {
        console.error("Failed to fetch trending TV shows", error);
      } finally {
        setLoading(false);
      }
    }
    fetchTrending();
  }, []);

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length === 0) {
      setIsSearching(false);
      // Reload trending shows if search cleared
      setLoading(true);
      try {
        const data = await getTrendingTVShows();
        setTVShows(data.results);
      } catch (error) {
        console.error("Failed to fetch trending TV shows", error);
      } finally {
        setLoading(false);
      }
      return;
    }
    setIsSearching(true);
    setLoading(true);
    try {
      const data = await searchTVShows(searchQuery.trim());
      setTVShows(data.results);
    } catch (error) {
      console.error("Failed to search TV shows", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = async () => {
    setSearchQuery("");
    setIsSearching(false);
    setLoading(true);
    try {
      const data = await getTrendingTVShows();
      setTVShows(data.results);
    } catch (error) {
      console.error("Failed to fetch trending TV shows", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={`${container} min-h-screen py-10`}>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {isSearching ? "Search Results" : "Trending TV Shows"}
        </h1>
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative min-w-0 flex-1 sm:w-72">
            <input
              type="text"
              placeholder="Search TV shows..."
              aria-label="Search TV shows"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`${inputClass} pr-10`}
            />
            {searchQuery ? (
              <button type="button" onClick={handleClearSearch} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
                <FiX size={18} />
              </button>
            ) : (
              <FiSearch className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            )}
          </div>
          <button type="submit" className={btnPrimary}>Search</button>
        </form>
      </div>

      {loading ? (
        <PageLoader label="Loading TV shows..." />
      ) : tvShows.length === 0 ? (
        <p className="py-16 text-center text-zinc-400">No results found.</p>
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
