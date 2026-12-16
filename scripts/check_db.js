const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbFile = path.join(__dirname, '..', 'db', 'viajamundo.db');
const db = new sqlite3.Database(dbFile, sqlite3.OPEN_READONLY, (err) => {
  if (err) return console.error('ERR', err.message);
});

function listTables() {
  db.all("SELECT name, type, sql FROM sqlite_master WHERE type IN ('table','view') ORDER BY name", (err, rows) => {
    if (err) { console.error(err); process.exit(1); }
    console.log('TABLES:');
    rows.forEach(r => console.log('-', r.name));

    // For each core table show count
    const tables = ['contactos','usuarios','destinos','paquetes','chat_mensajes','reservas','testimonios'];
    (async () => {
      for (const t of tables) {
        await new Promise(resolve => {
          db.get(`SELECT COUNT(*) as c FROM ${t}`, (e, r) => {
            if (e) console.log(`${t}: ERROR (${e.message})`);
            else console.log(`${t}: ${r.c}`);
            resolve();
          });
        });
      }
      db.close();
    })();
  });
}

listTables();
