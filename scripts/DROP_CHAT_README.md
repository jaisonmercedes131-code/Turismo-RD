Backup + eliminación de la tabla `chat_mensajes`

Archivos generados:
- `scripts/drop_chat_mensajes.sql` — Contiene SQL: DROP TABLE IF EXISTS chat_mensajes;
- `scripts/backup_and_drop_chat_mensajes.ps1` — Script PowerShell (Windows) que crea respaldo y, si `sqlite3` está en PATH, ejecuta el DROP.

Instrucciones (Windows - PowerShell):
1. Asegúrate de tener un respaldo: el script crea automáticamente `db/backups/viajamundo_YYYYMMDD_HHMMSS.db.bak`.
2. Ejecuta en PowerShell desde la raíz del proyecto:

```powershell
pwsh .\scripts\backup_and_drop_chat_mensajes.ps1
```

Si no tienes `sqlite3` en PATH, el script solo hará el respaldo y te pedirá ejecutar manualmente el SQL (puedes usar DB Browser for SQLite o instalar sqlite3).

Instrucciones (Linux/macOS):
1. Haz respaldo manualmente:

```bash
cp db/viajamundo.db db/backups/viajamundo_$(date +%Y%m%d_%H%M%S).db.bak
```

2. Ejecuta el SQL:

```bash
sqlite3 db/viajamundo.db "DROP TABLE IF EXISTS chat_mensajes;"
```

Notas:
- Ejecuta esto solo si estás seguro de que no necesitas el historial de chat.
- Si deseas conservar datos, exporta antes la tabla a CSV con `sqlite3` o DB Browser.
