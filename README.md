# ViajaMundo - Agencia de Turismo v2.0

🌍 Página web profesional + Backend + Base de Datos + Panel Admin

Una solución **completa y profesional** para agencias de turismo con:
- Frontend moderno y responsivo
- Backend con Node.js + Express
- Base de datos SQLite
- Panel administrativo
- API REST completa
- Documentación profesional

## 🚀 Versión 2.0 - NUEVO

### ✨ Principales características

**🗄️ Base de Datos SQLite**
- Persistencia de datos
- Contactos, reservas, usuarios, destinos, paquetes, testimonios

**📊 Panel Administrativo Profesional**
- Login seguro
- Dashboard con estadísticas
- Gestión de contactos
- Gestión de reservas
- Gestión de destinos
- Gestión de paquetes
- Gestión de usuarios

**🌐 Backend con Node.js + Express**
- 15+ endpoints API
- CORS habilitado
- Validación servidor-side
- Error handling básico
- Documentación de API

**🎨 Interfaz Moderna y Profesional**
- Gradientes elegantes
- Panel admin responsivo
- Efectos hover mejorados
- Diseño centrado en UX

### Secciones Principales
- **Header Responsivo**: Navegación fija con menú hamburguesa en móviles
- **Hero Section**: Sección de bienvenida con efectos visuales atractivos
- **Destinos**: Galería de 6 destinos turísticos principales con descripciones
- **Paquetes Turísticos**: 3 tipos de paquetes con precios y características
- **Galería de Imágenes**: Galería interactiva con efectos hover
- **Testimonios**: Reseñas de clientes satisfechos
- **Ventajas**: 6 razones para elegir ViajaMundo
- **Formulario de Contacto**: Contacto directo con validación
- **Footer**: Footer completo con links y redes sociales

## 📁 Estructura del Proyecto

```
agencia-turismo/
├── server.js              ← Backend (Express)
├── index.html             ← Frontend principal
├── admin.html             ← Panel administrativo
│
├── css/
│   └── styles.css         ← Estilos principales
│
├── js/
│   └── main.js            ← Funcionalidades frontend
│
├── db/
│   └── viajamundo.db     ← Base de datos SQLite
│
├── package.json           ← Dependencias NPM
├── .env.example           ← Variables de entorno
│
└── README.md              ← Este archivo
```

## 🚀 Instalación Rápida

### Requisitos
- Node.js 14+
- Terminal/PowerShell

### Pasos
```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor
npm start

# 3. Abrir en navegador
http://localhost:3000
```

## 📂 Acceso a Servicios

| Servicio | URL |
|----------|-----|
| 🌍 Frontend | http://localhost:3000 |
| 📊 Admin | http://localhost:3000/admin.html |
| 📡 API | http://localhost:3000/api/* |

## 🔑 Credenciales Por Defecto

Las credenciales del administrador deben configurarse en el archivo `.env` usando las variables `ADMIN_EMAIL` y `ADMIN_PASSWORD`. No pongas credenciales reales en el repositorio.

⚠️ **Cambiar en producción**

## 🌐 API Endpoints (selección)

### Contactos
```
GET    /api/contactos              → Obtener todos
POST   /api/contactos              → Crear nuevo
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

### Reservas
```
POST   /api/reservas               → Crear
GET    /api/reservas               → Listar
```

### Admin
```
POST   /api/admin/login            → Login (desarrollar JWT para producción)
GET    /api/estadisticas           → Estadísticas
```

## 🗄️ Base de Datos (Tablas principales)
- `contactos` - Formulario de contacto
- `usuarios` - Usuarios registrados
- `destinos` - Destinos turísticos
- `paquetes` - Paquetes de viaje
- `reservas` - Reservas de clientes
- `testimonios` - Reseñas

## 🐛 Solución de Problemas Comunes

### "Puerto 3000 en uso"
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :3000
kill -9 <PID>
```

### "SQLite error"
```bash
npm install sqlite3 --save
npm rebuild sqlite3
```

### "Admin login no funciona"
- Revisa que `server.js` está corriendo
- Verifica credenciales por defecto

---

## 🎯 Roadmap / Próximas Mejoras
- [ ] Autenticación JWT
- [ ] Integración de pago (Stripe)
- [ ] Notificaciones por email
- [ ] Sistema de ratings
- [ ] Búsqueda avanzada
- [ ] Multi-idioma (ES/EN/PT)
- [ ] Dashboard analítica
- [ ] Integración WhatsApp
- [ ] App móvil React Native
- [ ] PWA instalable

---

**Made with ❤️ by Your Dev Team**
