import { useEffect } from "react";
import { initDB } from "@/db";
import MovieListScreen from "./MovieListScreen";

export default function App() {
  useEffect(() => {
    initDB();
  }, []);

  return <MovieListScreen />;
}
