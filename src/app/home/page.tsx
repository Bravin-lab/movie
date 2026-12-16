"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as tmdb from "@/lib/tmdb";
import GenreDropdown from "@/components/GenreDropdown";
import { FiSearch, FiX } from "react-icons/fi";
import { PageLoader, PosterCard, btnPrimary, btnSecondary, inputClass, posterGrid } from "@/components/ui";

interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average?: number;
  overview?: string;
  backdrop_path?: string | null;
}

interface Genre {
  id: number;
  name: string;
}

export default function HomePage() {
  const [trending, setTrending] = useState<Movie[]>([]);
  const [popular, setPopular] = useState<Movie[]>([]);
  const [upcoming, setUpcoming] = useState<Movie[]>([]);
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  // Featured slides: the first few trending movies that have a backdrop image
  const slides = trending.filter((movie) => movie.backdrop_path).slice(0, 6);
  const slideCount = slides.length;

  // Change the featured movie and background every 7 seconds
  useEffect(() => {
    if (slideCount < 2) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slideCount);
    }, 7000);
    return () => clearInterval(timer);
  }, [slideCount]);

  useEffect(() => {
    async function fetchGenres() {
      try {
        const genreData = await tmdb.fetchGenres();
        setGenres(genreData.genres);
      } catch (error) {
        console.error("Failed to fetch genres", error);
      }
    }
    fetchGenres();
  }, []);

  useEffect(() => {
    if (!isSearching) {
      async function fetchMovies() {
        try {
          if (selectedGenre !== null) {
            const genreId = selectedGenre;
            const trendingData = await tmdb.discoverMoviesByGenre(genreId);
            const popularData = await tmdb.discoverMoviesByGenre(genreId);
            const upcomingData = await tmdb.getUpcomingMovies();

            setTrending(trendingData.results);
            setPopular(popularData.results);
            setUpcoming(upcomingData.results);
          } else {
            const trendingData = await tmdb.getTrendingMovies();
            const popularData = await tmdb.getPopularMovies();
            const upcomingData = await tmdb.getUpcomingMovies();

            setTrending(trendingData.results);
            setPopular(popularData.results);
            setUpcoming(upcomingData.results);
          }
        } catch (error) {
          console.error("Failed to fetch movies", error);
        } finally {
          setLoading(false);
        }
      }
      fetchMovies();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSearching, JSON.stringify(selectedGenre)]);

  if (loading) {
    return <PageLoader label="Loading movies..." />;
  }

  async function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim() === "") {
      setIsSearching(false);
      setSearchResults([]);
      return;
    }
    setLoading(true);
    setIsSearching(true);
    try {
      const data = await tmdb.searchMovies(searchQuery.trim());
      setSearchResults(data.results);
    } catch (error) {
      console.error("Search failed", error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  }

  function handleClearSearch() {
    setSearchQuery("");
    setIsSearching(false);
    setSearchResults([]);
  }

  const featured = slides[slideIndex % Math.max(slideCount, 1)];

  return (
    <main className="min-h-screen pb-16">
      <header className="relative flex min-h-[60vh] items-end">
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          {slides.map((movie, i) => (
            <div
              key={movie.id}
              className={`absolute inset-0 bg-cover bg-top transition-opacity duration-1000 lg:left-[15%] ${i === slideIndex ? "opacity-100" : "opacity-0"}`}
              style={{ backgroundImage: `url(https://image.tmdb.org/t/p/w1280${movie.backdrop_path})` }}
            />
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0b] via-[#0a0a0b]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] to-transparent to-60%" />

        <div className="relative w-full px-6 pb-10 pt-20 sm:px-10">
          {featured && !isSearching && (
            <div key={featured.id} className="mb-10 max-w-xl animate-[fadein_0.8s_ease]">
              <p className="mb-2 text-sm text-zinc-400">{selectedGenre === null ? "Trending this week" : "Featured"}</p>
              <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{featured.title}</h1>
              {featured.overview && <p className="mt-4 line-clamp-3 leading-relaxed text-zinc-300">{featured.overview}</p>}
              <Link href={`/movie/${featured.id}`} className={`${btnPrimary} mt-6`}>View details</Link>
            </div>
          )}

          <div className="flex flex-col gap-3 md:flex-row">
            <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
              <div className="relative min-w-0 flex-1">
                <input
                  type="text"
                  placeholder="Search movies..."
                  aria-label="Search movies"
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
              <button type="submit" className={btnSecondary}>Search</button>
            </form>
            <div className="md:w-64">
              <GenreDropdown genres={genres} selectedGenre={selectedGenre} onChange={(genreId) => setSelectedGenre(genreId)} />
            </div>
          </div>
        </div>
      </header>

      <div className="w-full space-y-12 px-6 pt-6 sm:px-10">
        {isSearching ? (
          <section>
            <h2 className="mb-5 text-xl font-semibold">Search Results</h2>
            {searchResults.length === 0 ? (
              <p className="py-16 text-center text-zinc-400">No results found.</p>
            ) : (
              <div className={posterGrid}>
                {searchResults.map((movie) => (
                  <PosterCard key={movie.id} href={`/movie/${movie.id}`} title={movie.title} posterPath={movie.poster_path} date={movie.release_date} rating={movie.vote_average} />
                ))}
              </div>
            )}
          </section>
        ) : (
          [
            { title: "Trending Movies", movies: trending },
            { title: "Popular Movies", movies: popular },
            { title: "Upcoming Movies", movies: upcoming },
          ].map((row) => (
            <section key={row.title}>
              <h2 className="mb-5 text-xl font-semibold">{row.title}</h2>
              <div className="flex gap-4 overflow-x-auto pb-4">
                {row.movies.map((movie) => (
                  <div key={movie.id} className="w-40 shrink-0 sm:w-44">
                    <PosterCard href={`/movie/${movie.id}`} title={movie.title} posterPath={movie.poster_path} date={movie.release_date} rating={movie.vote_average} />
                  </div>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </main>
  );
}