"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { btnPrimary } from "@/components/ui";

interface MovieBackdrop {
  id: number;
  backdrop_path: string;
  title: string;
}

export default function LandingPage() {
  const router = useRouter();
  const [backgroundImages, setBackgroundImages] = useState<MovieBackdrop[]>([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    // Fetch popular movies for background slideshow
    const fetchBackgroundImages = async () => {
      try {
        const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;
        const response = await fetch(
          `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&page=1`
        );
        const data = await response.json();
        if (data.results) {
          const moviesWithBackdrops = data.results
            .filter((movie: MovieBackdrop) => movie.backdrop_path)
            .slice(0, 10);
          setBackgroundImages(moviesWithBackdrops);
        } else {
          console.error("No results in TMDB response");
        }
      } catch (error) {
        console.error("Failed to fetch background images:", error);
      }
    };

    fetchBackgroundImages();
  }, []);

  // Background slideshow effect
  useEffect(() => {
    if (backgroundImages.length === 0) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % backgroundImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [backgroundImages]);

  // Redirect to the home page after 8 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/home");
    }, 8000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 text-white">
      {backgroundImages.length > 0 && (
        <Image
          src={`https://image.tmdb.org/t/p/original${backgroundImages[currentImageIndex].backdrop_path}`}
          alt=""
          fill
          className="object-cover"
          priority
          onError={() => setCurrentImageIndex((prev) => (prev + 1) % backgroundImages.length)}
        />
      )}
      <div className="absolute inset-0 bg-[#0a0a0b]/70" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] via-transparent to-[#0a0a0b]/60" />

      <div className="relative z-10 text-center">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">
          Movie<span className="text-red-600">Hub</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-zinc-300">Millions of movies and TV shows to discover.</p>
        <Link href="/home" className={`${btnPrimary} mt-8`}>
          Start watching
        </Link>
        <p className="mt-6 text-sm text-zinc-400">Made with ❤️ by Bravin</p>
      </div>
    </main>
  );
}
