import * as SQLite from 'expo-sqlite';

export const db = SQLite.openDatabaseSync('movies.db');

export const initDB = () => {
  db.execAsync(`
    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      year INTEGER,
      watched INTEGER DEFAULT 0,
      rating INTEGER,
      created_at INTEGER
    );
  `);
};
