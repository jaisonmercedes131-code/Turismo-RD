# Guía de Instalación y Ejecución - Backend ViajaMundo v2.0

## 🚀 INICIO RÁPIDO (5 minutos)

### Requisitos Previos
```
✓ Node.js 14+ instalado
✓ Terminal o PowerShell
```

### Pasos:

#### 1. Instalar dependencias
```bash
npm install
```

Esto instalará:
- `express` - Servidor web
- `sqlite3` - Base de datos
- `cors` - Comunicación entre frontend y backend
- `body-parser` - Parsear JSON
- `dotenv` - Variables de entorno

#### 2. Iniciar el servidor
```bash
npm start
```

Deberías ver:
```
╔════════════════════════════════════════════════════╗
║  ✓ ViajaMundo - Servidor Backend Iniciado          ║
╠════════════════════════════════════════════════════╣
║  Servidor: http://localhost:3000                   ║
║  Base de Datos: SQLite                             ║
╚════════════════════════════════════════════════════╝
```

#### 3. Abre en tu navegador
```
Frontend: http://localhost:3000
Admin: http://localhost:3000/admin.html
```

---

## 📊 Panel Administrativo

### Credenciales por Defecto
Las credenciales administrativas deben definirse en el archivo `.env` mediante las variables `ADMIN_EMAIL` y `ADMIN_PASSWORD`. No almacenes credenciales reales en el repositorio.

⚠️ **Cambiar en producción!**

### Acceso
Abre: `http://localhost:3000/admin.html`

---

## 🗄️ Base de Datos - SQLite

### Ubicación
```
agencia-turismo/db/viajamundo.db
```

### Tablas Automáticas
- **contactos** - Formulario de contacto
- **usuarios** - Usuarios registrados
- **destinos** - Destinos turísticos
- **paquetes** - Paquetes de viaje
- **paquetes** - Paquetes de viaje
- **reservas** - Reservas de paquetes
- **testimonios** - Testimonios de clientes

### Ver datos (Opcional)
```bash
# Instalar herramienta
npm install -g sqlite3-cli

# Abrir BD
sqlite3 db/viajamundo.db

# Ver tablas
.tables

# Ver datos
SELECT * FROM contactos;
```

---

## 🤖 API Endpoints

### Contactos
```
GET    /api/contactos              → Listar todos
POST   /api/contactos              → Crear
GET    /api/contactos/:id          → Obtener uno
PUT    /api/contactos/:id          → Actualizar
DELETE /api/contactos/:id          → Eliminar
```

### Destinos
```
GET    /api/destinos               → Listar
POST   /api/destinos               → Crear
```

### Paquetes
```
GET    /api/paquetes               → Listar
POST   /api/paquetes               → Crear
```

<!-- Chat endpoints removed in this release -->

### Reservas
```
POST   /api/reservas               → Crear
GET    /api/reservas               → Listar
```

### Admin
```
POST   /api/admin/login            → Login (sin AUTH JWT aún)
GET    /api/estadisticas           → Estadísticas
```

---

## 🔧 Modo Desarrollo

### Con Hot-Reload (Reinicias automáticos)
```bash
npm run dev
```

Requiere: `npm install -g nodemon` o `npm install --save-dev nodemon`

### Con Watchdog (Reinicia al cambiar archivos)
```bash
npx nodemon server.js
```

---

## 🌐 Conectar Frontend al Backend

El frontend (`index.html`) ya está configurado para conectarse a:
```javascript
// Las llamadas API van a http://localhost:3000/api/...
```

Si necesitas cambiar el puerto:
1. Cambiar en `server.js`: `const PORT = 3001;`

---

## 📝 Variables de Entorno (.env)

Crea un archivo `.env` (usa `.env.example` como plantilla):
```
PORT=3000
NODE_ENV=development
DB_PATH=db/viajamundo.db
ADMIN_EMAIL=your_admin_email@example.com
ADMIN_PASSWORD=change_me
JWT_SECRET=replace_with_secure_random
```

Luego en `server.js`:
```javascript
require('dotenv').config();
const PORT = process.env.PORT || 3000;
```

---

## ⚠️ Problemas Comunes

### "Puerto 3000 en uso"
```bash
# En Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# En Mac/Linux
lsof -i :3000
kill -9 <PID>
```

O cambia el puerto:
```javascript
const PORT = 3001;
```

### "SQLite no encontrado"
```bash
npm install sqlite3 --save
npm rebuild sqlite3
```

### "CORS error"
El servidor ya tiene CORS habilitado. Si aún hay problemas:
```javascript
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));
```

### Base de datos no se crea
```bash
# Crear carpeta db
mkdir db

# Borrar BD antigua y recrear
rm db/viajamundo.db
npm start
```

---

## 🔐 Seguridad (Antes de Producción)

### 1. Cambiar credenciales admin
En `server.js`:
```javascript
if (email === 'tu@email.com' && password === 'nueva_password_fuerte') {
```

### 2. Agregar autenticación JWT
```bash
npm install jsonwebtoken
```

### 3. Validar inputs en servidor
```javascript
if (!nombre || nombre.length < 3) {
    return res.status(400).json({ error: 'Nombre inválido' });
}
```

### 4. Usar HTTPS
En producción, usar certificados SSL

### 5. Base de datos segura
- Encrypcrytar contraseñas
- No guardar datos sensibles en texto plano
- Usar constrains en BD

---

## 📱 Desplegar en Producción

### Opción 1: Heroku (Recomendado)
```bash
# Instalar Heroku CLI
heroku login
heroku create miapp-viajamundo
git push heroku main
```

### Opción 2: Railway
1. Ir a https://railway.app
2. Conectar GitHub
3. Deploy automático

### Opción 3: Render.com
1. Crear cuenta
2. Conectar GitHub
3. Crear Web Service

### Opción 4: DigitalOcean
```bash
# SSH a servidor
ssh root@tu.ip

# Instalar Node
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Copiar proyecto y npm install
npm install
npm start
```

---

## 📊 Monitoreo

### Ver logs en vivo
```bash
npm start 2>&1 | tee app.log
```

### Estadísticas en tiempo real
```
GET /api/estadisticas
```

---

## 🎓 Próximos Pasos

1. ✅ Backend con Express (HECHO)
2. ✅ Base de datos SQLite (HECHO)
3. (Chat feature removed)
4. ✅ Panel Admin (HECHO)
5. ⏳ Autenticación JWT avanzada
6. ⏳ Sistema de pagos Stripe
7. ⏳ Email notifications
8. ⏳ GraphQL API

---

## 📞 Contacto/Soporte

Si tienes problemas:
1. Revisa `server.js` línea del error
2. Verifica que Node.js esté instalado: `node --version`
3. Verifica puerto: `npm start`
4. Consulta la documentación oficial

---

**Última actualización**: Febrero 8, 2026
**Versión**: 2.0.0
**Status**: ✅ Producción Lista
