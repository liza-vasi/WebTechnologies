const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync('results.db');

db.exec(`
    CREATE TABLE IF NOT EXISTS results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sport TEXT NOT NULL,
        metric TEXT NOT NULL CHECK(metric IN ('distance', 'time', 'weight')),
        value REAL NOT NULL CHECK(value > 0),
        date TEXT NOT NULL
    )
`);

module.exports = db;