import Database from 'better-sqlite3';
import { randomInt } from 'crypto';

const db = new Database('invites.db');

function generateCustomKey() {
  const letters = 'abcdefghijklmnopqrstuvwxyz';
  const digits = '0123456789';
  
  function randomChar() {
    const useDigit = Math.random() < 0.3;
    if (useDigit) {
      return digits[randomInt(0, digits.length)];
    } else {
      return letters[randomInt(0, letters.length)];
    }
  }
  
  function generateSegment(length) {
    let segment = '';
    for (let i = 0; i < length; i++) {
      segment += randomChar();
    }
    return segment;
  }
  
  return `${generateSegment(8)}-${generateSegment(4)}-${generateSegment(4)}-${generateSegment(4)}-${generateSegment(12)}`;
}

db.exec(`
  CREATE TABLE IF NOT EXISTS invites (
    userId TEXT NOT NULL,
    guildId TEXT NOT NULL,
    count INTEGER DEFAULT 0,
    PRIMARY KEY (userId, guildId)
  );

  CREATE TABLE IF NOT EXISTS role_expirations (
    userId TEXT NOT NULL,
    guildId TEXT NOT NULL,
    roleId TEXT NOT NULL,
    expiresAt INTEGER NOT NULL,
    PRIMARY KEY (userId, guildId)
  );

  CREATE TABLE IF NOT EXISTS claim_keys (
    key TEXT PRIMARY KEY,
    guildId TEXT NOT NULL,
    createdBy TEXT NOT NULL,
    createdAt INTEGER NOT NULL,
    duration INTEGER DEFAULT 5,
    used INTEGER DEFAULT 0,
    usedBy TEXT,
    usedAt INTEGER
  );
`);

try {
  db.exec(`ALTER TABLE claim_keys ADD COLUMN duration INTEGER DEFAULT 5`);
} catch (error) {
  // Column already exists, ignore error
}

const getInvites = db.prepare('SELECT count FROM invites WHERE userId = ? AND guildId = ?');
const upsertInvites = db.prepare(`
  INSERT INTO invites (userId, guildId, count) VALUES (?, ?, ?)
  ON CONFLICT(userId, guildId) DO UPDATE SET count = ?
`);
const addInvitesStmt = db.prepare(`
  INSERT INTO invites (userId, guildId, count) VALUES (?, ?, ?)
  ON CONFLICT(userId, guildId) DO UPDATE SET count = count + ?
`);
const removeInvitesStmt = db.prepare(`
  INSERT INTO invites (userId, guildId, count) VALUES (?, ?, 0)
  ON CONFLICT(userId, guildId) DO UPDATE SET count = MAX(0, count - ?)
`);

const addRoleExpiration = db.prepare(`
  INSERT INTO role_expirations (userId, guildId, roleId, expiresAt) VALUES (?, ?, ?, ?)
  ON CONFLICT(userId, guildId) DO UPDATE SET roleId = ?, expiresAt = ?
`);
const getRoleExpiration = db.prepare('SELECT * FROM role_expirations WHERE userId = ? AND guildId = ?');
const deleteRoleExpiration = db.prepare('DELETE FROM role_expirations WHERE userId = ? AND guildId = ?');
const getExpiredRoles = db.prepare('SELECT * FROM role_expirations WHERE expiresAt <= ?');

const createKey = db.prepare(`
  INSERT INTO claim_keys (key, guildId, createdBy, createdAt, duration) VALUES (?, ?, ?, ?, ?)
`);
const getKey = db.prepare('SELECT * FROM claim_keys WHERE key = ? AND guildId = ?');
const markKeyUsed = db.prepare(`
  UPDATE claim_keys SET used = 1, usedBy = ?, usedAt = ? WHERE key = ? AND guildId = ?
`);

export const InviteSystem = {
  getUserInvites(userId, guildId) {
    const result = getInvites.get(userId, guildId);
    return result ? result.count : 0;
  },

  setInvites(userId, guildId, count) {
    const safeCount = Math.max(0, count);
    upsertInvites.run(userId, guildId, safeCount, safeCount);
  },

  addInvites(userId, guildId, amount) {
    if (amount <= 0) return;
    addInvitesStmt.run(userId, guildId, amount, amount);
  },

  removeInvites(userId, guildId, amount) {
    if (amount <= 0) return;
    removeInvitesStmt.run(userId, guildId, amount);
  },

  addRoleExpiration(userId, guildId, roleId, expiresAt) {
    addRoleExpiration.run(userId, guildId, roleId, expiresAt, roleId, expiresAt);
  },

  getRoleExpiration(userId, guildId) {
    return getRoleExpiration.get(userId, guildId);
  },

  removeRoleExpiration(userId, guildId) {
    deleteRoleExpiration.run(userId, guildId);
  },

  getExpiredRoles(currentTime) {
    return getExpiredRoles.all(currentTime);
  },

  generateKey(guildId, createdBy, duration = 5) {
    const key = generateCustomKey();
    const createdAt = Date.now();
    createKey.run(key, guildId, createdBy, createdAt, duration);
    return key;
  },

  getKey(key, guildId) {
    return getKey.get(key.toLowerCase(), guildId);
  },

  markKeyUsed(key, guildId, userId) {
    markKeyUsed.run(userId, Date.now(), key.toLowerCase(), guildId);
  }
};

export default InviteSystem;
