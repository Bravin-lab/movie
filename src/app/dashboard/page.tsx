"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";
import * as tmdb from "@/lib/tmdb";
import { FiTrash2 } from "react-icons/fi";
import { PageLoader, container } from "@/components/ui";

interface UserProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
}

interface WatchlistItem {
  id: number;
  movie_id: number;
  title: string;
  type: "movie" | "tv";
  poster_path?: string | null;
}

interface FavoriteItem {
  id: number;
  movie_id: number;
  title: string;
  type: "movie" | "tv";
  poster_path?: string | null;
}

export default function UserDashboard() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUserData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // Fetch user profile from user_profiles table
        const { data: profileData, error: profileError } = await supabase
          .from("user_profiles")
          .select("id, FullName, avatar_url")
          .eq("id", user.id)
          .single();

        if (profileError) {
          console.error("Error fetching user profile:", profileError);
          setUserProfile({
            id: user.id,
            full_name: user.user_metadata.full_name || user.email || "User",
            email: user.email || null,
            avatar_url: user.user_metadata.avatar_url ?? null,
          });
        } else {
          setUserProfile({
            id: profileData.id,
            full_name: profileData.FullName && profileData.FullName.trim() !== "" ? profileData.FullName : "User",
            email: user.email || null,
            avatar_url: profileData.avatar_url ?? null,
          });
        }

        // Fetch watchlist from Supabase
        const { data: watchlistData, error: watchlistError } = await supabase
          .from("watchlist")
          .select("*")
          .eq("user_id", user.id);
        if (watchlistError) throw watchlistError;

        // Fetch favorites from Supabase
        const { data: favoritesData, error: favoritesError } = await supabase
          .from("favorites")
          .select("*")
          .eq("user_id", user.id);
        if (favoritesError) throw favoritesError;

        // Fetch poster paths for watchlist items
        const watchlistWithPosters = await Promise.all(
          (watchlistData || []).map(async (item: WatchlistItem) => {
            try {
              if (item.type === "movie") {
                const details = await tmdb.getMovieDetails(item.movie_id);
                return { ...item, poster_path: details.poster_path };
              } else if (item.type === "tv") {
                const details = await tmdb.getTVShowDetails(item.movie_id);
                return { ...item, poster_path: details.poster_path };
              }
              return item;
            } catch (error) {
              console.error("Error fetching watchlist item details:", error);
              return item;
            }
          })
        );

        // Fetch poster paths for favorite items
        const favoritesWithPosters = await Promise.all(
          (favoritesData || []).map(async (item: FavoriteItem) => {
            try {
              if (item.type === "movie") {
                const details = await tmdb.getMovieDetails(item.movie_id);
                return { ...item, poster_path: details.poster_path };
              } else if (item.type === "tv") {
                const details = await tmdb.getTVShowDetails(item.movie_id);
                return { ...item, poster_path: details.poster_path };
              }
              return item;
            } catch (error) {
              console.error("Error fetching favorite item details:", error);
              return item;
            }
          })
        );

        setWatchlist(watchlistWithPosters);
        setFavorites(favoritesWithPosters);
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchUserData();
  }, []);

  const removeFromWatchlist = async (id: number) => {
    if (!userProfile) return;
    try {
      const { error } = await supabase
        .from("watchlist")
        .delete()
        .eq("id", id)
        .eq("user_id", userProfile.id);
      if (error) throw error;
      setWatchlist(watchlist.filter(item => item.id !== id));
    } catch (error) {
      console.error("Error removing from watchlist:", error);
    }
  };

  const removeFromFavorites = async (id: number) => {
    if (!userProfile) return;
    try {
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("id", id)
        .eq("user_id", userProfile.id);
      if (error) throw error;
      setFavorites(favorites.filter(item => item.id !== id));
    } catch (error) {
      console.error("Error removing from favorites:", error);
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  if (!userProfile) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-6 text-center text-zinc-400">
        User not logged in.
      </div>
    );
  }

  const renderItems = (
    items: (WatchlistItem | FavoriteItem)[],
    empty: string,
    onRemove?: (id: number) => void,
    keyPrefix = ""
  ) =>
    items.length === 0 ? (
      <p className="py-8 text-zinc-400">{empty}</p>
    ) : (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={`${keyPrefix}${item.id}`} className="flex items-center gap-4 rounded-xl border border-white/10 bg-zinc-900/60 p-4">
            {item.poster_path ? (
              <Image
                src={`https://image.tmdb.org/t/p/w92${item.poster_path}`}
                alt={item.title}
                width={60}
                height={90}
                className="rounded-lg"
              />
            ) : (
              <div className="flex h-[90px] w-[60px] shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-center text-xs text-zinc-500">
                No Image
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold">{item.title}</h3>
              <p className="text-sm capitalize text-zinc-400">{item.type}</p>
            </div>
            {onRemove && (
              <button
                onClick={() => onRemove(item.id)}
                aria-label={`Remove ${item.title}`}
                className="flex h-11 w-11 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-red-600/20 hover:text-red-400"
              >
                <FiTrash2 size={18} />
              </button>
            )}
          </div>
        ))}
      </div>
    );

  return (
    <main className={`${container} min-h-screen space-y-12 py-12`}>
      <header>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Welcome back, {userProfile.full_name}</h1>
        <p className="mt-2 text-zinc-400">Manage your watchlist and favorites</p>
      </header>

      <section className="flex flex-col items-center gap-6 rounded-2xl border border-white/10 bg-zinc-900/60 p-6 sm:flex-row sm:p-8">
        <label htmlFor="avatarUpload" className="cursor-pointer" title="Change avatar">
          {userProfile.avatar_url ? (
            <Image
              src={userProfile.avatar_url}
              alt={userProfile.full_name || "User"}
              width={112}
              height={112}
              className="h-28 w-28 rounded-full border-2 border-white/20 object-cover"
            />
          ) : (
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-zinc-800 text-4xl font-bold">
              {(userProfile.full_name || "U").charAt(0)}
            </div>
          )}
        </label>
        <input
          type="file"
          id="avatarUpload"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            if (!e.target.files || e.target.files.length === 0) return;
            const file = e.target.files[0];
            const userId = userProfile?.id;
            if (!userId) return;

            const formData = new FormData();
            formData.append("file", file);
            formData.append("userId", userId);

            try {
              const response = await fetch("/api/upload-avatar", {
                method: "POST",
                body: formData,
              });

              let data;
              try {
                data = await response.clone().json();
              } catch {
                const text = await response.text();
                console.error("Error uploading avatar: Response is not JSON:", text);
                return;
              }

              if (!response.ok) {
                console.error("Error uploading avatar:", data.error);
                return;
              }

              setUserProfile((prev) =>
                prev ? { ...prev, avatar_url: data.publicUrl } : prev
              );
            } catch (error) {
              console.error("Error uploading avatar:", error);
            }
          }}
        />
        <div className="text-center sm:text-left">
          <p className="text-2xl font-bold">{userProfile.full_name || "User"}</p>
          <p className="mb-4 text-sm text-zinc-400">{userProfile.email}</p>
          <div className="flex justify-center gap-8 sm:justify-start">
            <div>
              <p className="text-2xl font-bold">{watchlist.length}</p>
              <p className="text-xs text-zinc-400">Watchlist</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{favorites.length}</p>
              <p className="text-xs text-zinc-400">Favorites</p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-5 text-xl font-semibold">Watchlist</h2>
        {renderItems(watchlist, "Your watchlist is empty.", removeFromWatchlist, "w-")}
      </section>

      <section>
        <h2 className="mb-5 text-xl font-semibold">Favorites</h2>
        {renderItems(favorites, "You have no favorite items.", removeFromFavorites, "f-")}
      </section>

      <section>
        <h2 className="mb-5 text-xl font-semibold">Suggestions</h2>
        {watchlist.length === 0 && favorites.length === 0
          ? <p className="py-8 text-zinc-400">No suggestions available. Add items to your watchlist or favorites to get suggestions.</p>
          : renderItems([...watchlist.slice(0, 2), ...favorites.slice(0, 2)], "", undefined, "s-")}
      </section>
    </main>
  );
}
