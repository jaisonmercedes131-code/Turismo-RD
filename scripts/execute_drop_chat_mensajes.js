#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const DB_FILE = path.join(__dirname, '..', 'db', 'viajamundo.db');
const BACKUP_DIR = path.join(__dirname, '..', 'db', 'backups');

if (!fs.existsSync(DB_FILE)) {
  console.error('Database file not found:', DB_FILE);
  process.exit(1);
}

if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR, { recursive: true });
const ts = new Date().toISOString().replace(/[:.]/g, '-');
const backupPath = path.join(BACKUP_DIR, `viajamundo_${ts}.db.bak`);
fs.copyFileSync(DB_FILE, backupPath);
console.log('Backup created:', backupPath);

const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error('Failed to open DB:', err.message);
    process.exit(1);
  }
});

db.serialize(() => {
  db.run('DROP TABLE IF EXISTS chat_mensajes;', (err) => {
    if (err) {
      console.error('Error dropping table chat_mensajes:', err.message);
      db.close(() => process.exit(1));
      return;
    }
    console.log('Table `chat_mensajes` dropped (if it existed).');
    db.close(() => process.exit(0));
  });
});
