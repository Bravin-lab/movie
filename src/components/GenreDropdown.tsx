"use client";

import { Genre } from "@/lib/tmdb";

export interface GenreDropdownProps {
  genres: Genre[];
  selectedGenre: number | null;
  onChange: (genreId: number | null) => void;
}

export default function GenreDropdown({
  genres,
  selectedGenre,
  onChange,
}: GenreDropdownProps) {
  return (
    <select
      aria-label="Filter by genre"
      value={selectedGenre ?? ""}
      onChange={(e) => {
        const value = e.target.value;
        onChange(value === "" ? null : Number(value));
      }}
      className="w-full rounded-lg border border-white/10 bg-zinc-900 px-4 py-3 text-white placeholder-zinc-500 focus:border-white/40 focus:outline-none"
    >
      <option value="">All genres</option>
      {genres.map((genre) => (
        <option key={genre.id} value={String(genre.id)}>
          {genre.name}
        </option>
      ))}
    </select>
  );
}
