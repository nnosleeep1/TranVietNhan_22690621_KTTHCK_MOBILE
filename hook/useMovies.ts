import { useState, useEffect, useCallback, useMemo } from "react";
import { Alert } from "react-native";
import { db, toggleWatched, updateMovie, deleteMovie } from "@/db";

export type Movie = {
  id: number;
  title: string;
  year: number | null;
  watched: number;
  rating: number | null;
};

export function useMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [importLoading, setImportLoading] = useState(false);
  const [importError, setImportError] = useState("");

  const [search, setSearch] = useState("");
  const [watchedFilter, setWatchedFilter] = useState<"all" | "watched" | "unwatched">("all");

  // ==========================
  // Load movies
  // ==========================
  const loadMovies = useCallback(async () => {
    try {
      const rows = await db.getAllAsync<Movie>(
        "SELECT * FROM movies ORDER BY created_at DESC"
      );
      setMovies(rows);
    } catch (err) {
      console.log("Error loading movies:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  // ==========================
  // Toggle watched
  // ==========================
  const toggleMovieWatched = useCallback(
    async (id: number, current: number) => {
      const newValue = current === 1 ? 0 : 1;
      await toggleWatched(id, newValue);
      loadMovies();
    },
    [loadMovies]
  );

  // ==========================
  // Delete movie
  // ==========================
  const removeMovie = useCallback(
    (movie: Movie) => {
      Alert.alert(
        "Xác nhận",
        `Bạn có chắc muốn xóa phim "${movie.title}" không?`,
        [
          { text: "Hủy", style: "cancel" },
          {
            text: "Xóa",
            style: "destructive",
            onPress: async () => {
              await deleteMovie(movie.id);
              loadMovies();
            },
          },
        ]
      );
    },
    [loadMovies]
  );

  // ==========================
  // Add movie
  // ==========================
  const addMovie = useCallback(
    async (title: string, year: number | null, rating: number | null) => {
      await db.runAsync(
        `INSERT INTO movies (title, year, watched, rating, created_at)
         VALUES (?, ?, 0, ?, ?)`,
        [title, year ?? null, rating ?? null, Date.now()]
      );
      loadMovies();
    },
    [loadMovies]
  );

  // ==========================
  // Edit movie
  // ==========================
  const editMovie = useCallback(
    async (id: number, title: string, year: number | null, rating: number | null) => {
      await updateMovie(id, title, year ?? undefined, rating ?? undefined);
      loadMovies();
    },
    [loadMovies]
  );

  // ==========================
  // Import from API
  // ==========================
  const importMoviesFromAPI = useCallback(
    async (apiUrl: string) => {
      setImportLoading(true);
      setImportError("");
      try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error("Lỗi khi lấy dữ liệu từ API");

        const data = await response.json();

        for (const item of data) {
          const title = item.title?.trim();
          const year = item.year ? Number(item.year) : null;
          const rating = item.rating ? Number(item.rating) : null;

          if (!title) continue;

          const exists = movies.some(
            (m) => m.title.toLowerCase() === title.toLowerCase() && m.year === year
          );
          if (exists) continue;

          await db.runAsync(
            `INSERT INTO movies (title, year, watched, rating, created_at)
             VALUES (?, ?, 0, ?, ?)`,
            [title, year ?? null, rating ?? null, Date.now()]
          );
        }

        loadMovies();
      } catch (err) {
        console.log(err);
        setImportError("Không thể import phim từ API");
      } finally {
        setImportLoading(false);
      }
    },
    [movies, loadMovies]
  );

  // ==========================
  // Filtered movies
  // ==========================
  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const matchesSearch = movie.title.toLowerCase().includes(search.toLowerCase());
      const matchesWatched =
        watchedFilter === "all"
          ? true
          : watchedFilter === "watched"
          ? movie.watched === 1
          : movie.watched === 0;
      return matchesSearch && matchesWatched;
    });
  }, [movies, search, watchedFilter]);

  return {
    movies,
    loading,
    filteredMovies,
    search,
    setSearch,
    watchedFilter,
    setWatchedFilter,
    importLoading,
    importError,
    loadMovies,
    toggleMovieWatched,
    removeMovie,
    addMovie,
    editMovie,
    importMoviesFromAPI,
  };
}
