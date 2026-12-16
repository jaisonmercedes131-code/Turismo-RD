const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');

const DB = path.join(__dirname, '..', 'db', 'viajamundo.db');
const backupsDir = path.join(__dirname, '..', 'db', 'backups');

if (!fs.existsSync(DB)) {
  console.error('Database not found:', DB);
  process.exit(1);
}
if (!fs.existsSync(backupsDir)) fs.mkdirSync(backupsDir, { recursive: true });

const ts = new Date().toISOString().replace(/[:.]/g, '-');
const bak = path.join(backupsDir, `viajamundo_${ts}.db.bak`);
fs.copyFileSync(DB, bak);
console.log('Backup created:', bak);

const db = new sqlite3.Database(DB, sqlite3.OPEN_READWRITE, (err) => {
  if (err) {
    console.error('Error opening DB:', err);
    process.exit(1);
  }
});

let total = 0;
let updated = 0;

db.serialize(() => {
  db.all('SELECT id, email, password FROM usuarios', (err, rows) => {
    if (err) {
      console.error('Error reading usuarios:', err);
      db.close();
      process.exit(1);
    }

    total = rows.length;
    if (total === 0) {
      console.log('No users found.');
      db.close();
      process.exit(0);
    }

    (async () => {
      for (const row of rows) {
        const pwd = String(row.password || '');
        if (!pwd.startsWith('$2')) {
          // Plaintext - hash it
          try {
            const hash = await bcrypt.hash(pwd, 10);
            await new Promise((res, rej) => {
              db.run('UPDATE usuarios SET password = ? WHERE id = ?', [hash, row.id], function(err) {
                if (err) return rej(err);
                res();
              });
            });
            updated++;
            console.log(`Updated user ${row.email} (id=${row.id})`);
          } catch (e) {
            console.error('Error hashing/updating user', row.id, e);
          }
        }
      }

      console.log(`Done. Total users: ${total}. Passwords hashed: ${updated}. Backup: ${bak}`);
      db.close();
      process.exit(0);
    })();
  });
});
