const db = require("./connection");

function runMigrations() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS Contact (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      phoneNumber     TEXT,
      email           TEXT,
      linkedId        INTEGER REFERENCES Contact(id) ON DELETE SET NULL,
      linkPrecedence  TEXT NOT NULL CHECK(linkPrecedence IN ('primary','secondary')),
      createdAt       DATETIME NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      updatedAt       DATETIME NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
      deletedAt       DATETIME
    );
  `);

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_contact_email
      ON Contact(email)
      WHERE email IS NOT NULL AND deletedAt IS NULL;

    CREATE INDEX IF NOT EXISTS idx_contact_phone
      ON Contact(phoneNumber)
      WHERE phoneNumber IS NOT NULL AND deletedAt IS NULL;

    CREATE INDEX IF NOT EXISTS idx_contact_linkedId
      ON Contact(linkedId)
      WHERE linkedId IS NOT NULL;
  `);
  console.log("Database migrations ran successfully.");
}
module.exports = { runMigrations };