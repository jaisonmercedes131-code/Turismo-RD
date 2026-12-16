-- Drop table script for 'chat_mensajes'
-- RECOMENDACIÓN: Haz un respaldo de la base de datos antes de ejecutar.

PRAGMA foreign_keys=OFF;
BEGIN TRANSACTION;
DROP TABLE IF EXISTS chat_mensajes;
COMMIT;
VACUUM;

-- Fin del script
