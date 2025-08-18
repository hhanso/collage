"use client";

import { useState, useEffect } from "react";
import { useDebounce } from "./useDebounce";

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMovies, setSelectedMovies] = useState<any[]>([]);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    async function search() {
      const res = await fetch(`/api/search?query=${encodeURIComponent(debouncedQuery)}`);
      const data = await res.json();
      setResults(data.results || []);
      setIsOpen(true);
    }

    search();
  }, [debouncedQuery]);

  function handleSelect(movie: any) {
    setSelectedMovies([...selectedMovies, movie]);
    setQuery("");
    setIsOpen(false);
    // later you could also: add to collage, navigate, etc.
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="relative w-full max-w-xl mx-auto pt-8">
        <input
          autoFocus
          placeholder="Search for a movie..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full placeholder-neutral-800 [&::placeholder]:duration-200 [&::placeholder]:transition-all focus:placeholder-neutral-600 tracking-wide text-2xl text-white bg-transparent duration-150 transition-all ease-out px-4 py-2 text-center outline-none"
        />
        {isOpen && results.length > 0 && (
          <div className="absolute left-0 right-0 mt-2 max-h-[400px] overflow-y-auto bg-neutral-950/90 rounded-lg shadow-xl z-50">
            {results.slice(0, 6).map((movie) => (
              <div
                key={movie.id}
                onClick={() => handleSelect(movie)}
                className="flex items-center gap-3 p-2 hover:bg-neutral-800/50 cursor-pointer transition"
              >
                {movie.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                    alt={movie.title}
                    className="w-12 h-16 object-cover rounded"
                  />
                ) : (
                  <div className="w-12 h-16 bg-neutral-700 rounded" />
                )}
                <span className="text-white text-lg">{movie.title}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="w-full h-screen">
        <Collage movies={selectedMovies} />
      </div>
    </div>
  );
}

function Collage({ movies, depth = 0 }: { movies: any[]; depth?: number }) {
  if (movies.length === 0) return null;

  // base case
  if (movies.length === 1) {
    const movie = movies[0];
    return (
      <div className="relative w-full h-full">
  <div className="absolute inset-0 aspect-[2/3] mx-auto">
    <img
      src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
      alt=""
      className="w-full h-full object-cover"
    />
  </div>
</div>
    );
  }

  // randomly decide split style
  const splitType = Math.random();

  // split movies into two groups
  const splitIndex = Math.floor(Math.random() * (movies.length - 1)) + 1;
  const first = movies.slice(0, splitIndex);
  const second = movies.slice(splitIndex);

  if (splitType < 0.33) {
    // vertical split
    return (
      <div className="grid grid-cols-2 w-full h-full">
        <Collage movies={first} depth={depth + 1} />
        <Collage movies={second} depth={depth + 1} />
      </div>
    );
  } else if (splitType < 0.66) {
    // horizontal split
    return (
      <div className="grid grid-rows-2 w-full h-full">
        <Collage movies={first} depth={depth + 1} />
        <Collage movies={second} depth={depth + 1} />
      </div>
    );
  } else {
    // diagonal split (overlay + clip paths)
    return (
      <div className="relative w-full h-full">
        <div
          className="absolute inset-0"
          style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }}
        >
          <Collage movies={first} depth={depth + 1} />
        </div>
        <div
          className="absolute inset-0"
          style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}
        >
          <Collage movies={second} depth={depth + 1} />
        </div>
      </div>
    );
  }
}