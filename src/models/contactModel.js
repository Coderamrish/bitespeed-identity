const db = require("../db/connection");

// ── Statements are prepared lazily (after migrations have run) ────────────────
let stmts = null;

function getStmts() {
  if (stmts) return stmts;

  stmts = {
    findByEmailOrPhone: db.prepare(`
      SELECT * FROM Contact
      WHERE deletedAt IS NULL
        AND (
          (email       IS NOT NULL AND email       = ?)
          OR
          (phoneNumber IS NOT NULL AND phoneNumber = ?)
        )
    `),

    findClusterByPrimaryId: db.prepare(`
      SELECT * FROM Contact
      WHERE deletedAt IS NULL
        AND (id = ? OR linkedId = ?)
      ORDER BY createdAt ASC
    `),

    findById: db.prepare(`
      SELECT * FROM Contact
      WHERE id = ? AND deletedAt IS NULL
    `),

    insert: db.prepare(`
      INSERT INTO Contact (phoneNumber, email, linkedId, linkPrecedence, createdAt, updatedAt)
      VALUES (@phoneNumber, @email, @linkedId, @linkPrecedence,
              strftime('%Y-%m-%dT%H:%M:%fZ','now'),
              strftime('%Y-%m-%dT%H:%M:%fZ','now'))
    `),

    makeSecondary: db.prepare(`
      UPDATE Contact
      SET linkPrecedence = 'secondary',
          linkedId       = ?,
          updatedAt      = strftime('%Y-%m-%dT%H:%M:%fZ','now')
      WHERE id = ?
    `),

    findSecondariesByPrimaryId: db.prepare(`
      SELECT * FROM Contact
      WHERE deletedAt IS NULL
        AND linkedId = ?
      ORDER BY createdAt ASC
    `),
  };

  return stmts;
}

// ── Exported Functions ────────────────────────────────────────────────────────

function findByEmailOrPhone(email, phoneNumber) {
  return getStmts().findByEmailOrPhone.all(email, phoneNumber);
}

function findClusterByPrimaryId(primaryId) {
  return getStmts().findClusterByPrimaryId.all(primaryId, primaryId);
}

function findById(id) {
  return getStmts().findById.get(id);
}

function createContact(input) {
  const result = getStmts().insert.run(input);
  const inserted = findById(result.lastInsertRowid);
  if (!inserted) throw new Error("Failed to retrieve newly inserted Contact");
  return inserted;
}

function makeSecondary(contactId, newPrimaryId) {
  getStmts().makeSecondary.run(newPrimaryId, contactId);
}

function findSecondariesByPrimaryId(primaryId) {
  return getStmts().findSecondariesByPrimaryId.all(primaryId);
}

module.exports = {
  findByEmailOrPhone,
  findClusterByPrimaryId,
  findById,
  createContact,
  makeSecondary,
  findSecondariesByPrimaryId,
};