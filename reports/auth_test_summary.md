# Resumen Pruebas de Autenticación

Fecha: 2026-02-22

Entorno: servidor local (http://localhost:3000)

Comandos ejecutados:

- `node server.js` (servidor en background)
- `node scripts/test_auth.js`

Resultados:

1. Registro de usuario de prueba: 400 (El email ya está registrado)
2. Login administrador: 200 — JWT emitido (admin)
3. Acceso `/api/estadisticas` con token admin: 200 — estadísticas devueltas
4. Login usuario de prueba (`test-login@example.com`): 200 — JWT emitido (usuario)
5. Acceso `/api/estadisticas` con token de usuario: 403 — Acceso restringido: admin requerido

Notas:
- JWTs emitidos y verificados, endpoint administrativo protegido correctamente.
- No se incluyen tokens ni credenciales en este informe.

Acción realizada por el asistente: commit de cambios de accesibilidad y este informe.
