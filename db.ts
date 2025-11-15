import * as SQLite from "expo-sqlite";

export const db = SQLite.openDatabaseSync("movies.db");

export const toggleWatched = (id: number, watched: number) => {
  db.runAsync(
    "UPDATE movies SET watched = ? WHERE id = ?",
    [watched, id]
  );
};
export const updateMovie = (id: number, title: string, year?: number, rating?: number) => {
  return db.runAsync(
    `UPDATE movies 
     SET title = ?, year = ?, rating = ?
     WHERE id = ?`,
    [title, year || null, rating || null, id]
  );
};
export const deleteMovie = (id: number) => {
  return db.runAsync("DELETE FROM movies WHERE id = ?", [id]);
};

export const initDB = async () => {
  // 1. Tạo bảng nếu chưa tồn tại
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      year INTEGER,
      watched INTEGER DEFAULT 0,
      rating INTEGER,
      created_at INTEGER
    );
  `);

  console.log("Table movies ready.");

  // 2. Kiểm tra xem bảng có dữ liệu chưa
  const existing = await db.getAllAsync<{ count: number }>(
  "SELECT COUNT(*) as count FROM movies"
);

if (existing[0].count === 0) {
  console.log("Seeding sample movies...");

  const now = Date.now();

  await db.runAsync(
    `INSERT INTO movies (title, year, watched, rating, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    ["Inception", 2010, 0, null, now]
  );

  await db.runAsync(
    `INSERT INTO movies (title, year, watched, rating, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    ["Interstellar", 2014, 0, null, now]
  );

  console.log("Seed completed!");
}
}
