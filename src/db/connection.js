const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");
require("dotenv").config();
const DB_PATH = process.env.DB_PATH || "./data/bitespeed.db";
const resolvedPath = path.resolve(DB_PATH);
// directory exists before opening the file
const dir = path.dirname(resolvedPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}
const db = new Database(resolvedPath);
// WAL mode gives better concurrent read performance
db.pragma("journal_mode = WAL");
// Enforce foreign-key constraints
db.pragma("foreign_keys = ON");
module.exports = db;