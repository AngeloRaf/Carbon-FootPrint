const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./data/answers.db');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trajet TEXT,
      km REAL,
      repas TEXT,
      viande INTEGER,
      campus TEXT,
      chauffage TEXT,
      total REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = db;