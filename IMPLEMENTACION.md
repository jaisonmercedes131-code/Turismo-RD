# Guía de Implementación - ViajaMundo

## División del Proyecto en Roles

```
FRONTEND (HTML/CSS/JS)
├── index.html - Estructura principal
├── css/styles.css - Estilos del sitio
├── js/main.js - Lógica del navegador
└── img/ - Recursos visuales

BACKEND (Futuro)
├── API REST para reservas
├── Base de datos (destinos, paquetes, usuarios)
├── Sistema de pagos
└── Panel administrativo
```

## Flujo de Usuario

1. Usuario entra al sitio
2. Navega por secciones (Destinos, Paquetes)
3. Lee testimonios y ventajas
4. Rellena formulario de contacto
5. Recibe confirmación de contacto
6. Reprogramación: Se comunica con agencia

## Pasos para Producción

### 1. Antes de Publicar
- [ ] Reemplazar datos ficticios con datos reales
- [ ] Agregar imágenes de calidad (no usar placeholder)
- [ ] Configurar formulario (FormSubmit o backend propio)
- [ ] Probar en diferentes navegadores
- [ ] Probar en dispositivos móviles

### 2. Hosting
Opciones recomendadas (gratuitas o económicas):
- **Netlify** (recomendado)
- **Vercel**
- **GitHub Pages**
- **000webhost**
- **Hostinger**

### 3. Dominio
- Registrar dominio: GoDaddy, Namecheap, etc.
- Conectar dominio al hosting
- Configurar HTTPS/SSL

### 4. Optimizaciones
```css
/* Optimizar imágenes */
/* Usar WebP donde sea posible */
/* Comprimir CSS y JS */
/* Lazy loading de imágenes */
```

## Estructura de Base de Datos (para backend)

```sql
-- Destinos
CREATE TABLE destinos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100),
    descripcion TEXT,
    imagen VARCHAR(255),
    precio_minimo DECIMAL,
    created_at TIMESTAMP
);

-- Paquetes
CREATE TABLE paquetes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100),
    duracion INT,
    precio DECIMAL,
    destino_id INT,
    features TEXT,
    created_at TIMESTAMP,
    FOREIGN KEY (destino_id) REFERENCES destinos(id)
);

-- Contactos
CREATE TABLE contactos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100),
    email VARCHAR(100),
    telefono VARCHAR(20),
    destino VARCHAR(100),
    mensaje TEXT,
    leido BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP
);

-- Usuarios
CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    nombre VARCHAR(100),
    estado ENUM('activo', 'inactivo'),
    rol ENUM('admin', 'usuario'),
    created_at TIMESTAMP
);
```

## Rutas API (Backend)

### Destinos
```
GET    /api/destinos              -> Listar todos
GET    /api/destinos/:id          -> Obtener uno
POST   /api/destinos              -> Crear nuevo
PUT    /api/destinos/:id          -> Actualizar
DELETE /api/destinos/:id          -> Eliminar
```

### Paquetes
```
GET    /api/paquetes              -> Listar todos
GET    /api/paquetes/:id          -> Obtener uno
POST   /api/paquetes              -> Crear nuevo
PUT    /api/paquetes/:id          -> Actualizar
DELETE /api/paquetes/:id          -> Eliminar
```

### Contactos
```
POST   /api/contactos             -> Guardar contacto
GET    /api/contactos             -> Listar (admin)
PUT    /api/contactos/:id/leer    -> Marcar como leído
DELETE /api/contactos/:id         -> Eliminar
```

## Tecnologías Sugeridas para Backend

### Option A: Node.js + Express
```javascript
// Ejemplo
const express = require('express');
const app = express();

app.post('/api/contactos', (req, res) => {
    // Procesar contacto
});
```

### Option B: PHP + Laravel
```php
Route::post('/contactos', 'ContactoController@store');
```

### Option C: Python + Django
```python
path('api/contactos/', views.create_contacto, name='create_contacto'),
```

## Checklist de Seguridad

- [ ] Validar entrada de datos en backend
- [ ] Usar HTTPS/SSL
- [ ] Proteger rutas de admin
- [ ] Sanitizar inputs para prevenir XSS
- [ ] Usar CSRF tokens
- [ ] Limitar rate limiting
- [ ] Hash de contraseñas (bcrypt)
- [ ] Validación de email
- [ ] Logs de acceso

## Performance

### Optimizaciones Críticas
1. **Imágenes**: Usar WebP con fallback PNG/JPG
2. **CSS**: Minificar y eliminar no usado
3. **JS**: Code splitting, lazy loading
4. **Caching**: Configurar cachés HTTP
5. **CDN**: Usar CDN para assets
6. **Gzip**: Comprimir respuestas

### Métricas Core Web Vitals (Google)
- LCP (Largest Contentful Paint): < 2.5s
- FID (First Input Delay): < 100ms
- CLS (Cumulative Layout Shift): < 0.1

## Testing

### Test Unitarios (JavaScript)
```javascript
// Ejemplo con Jest
test('validarEmail debe retornar true para email válido', () => {
    expect(validarEmail('test@example.com')).toBe(true);
});
```

### Test de Integración
- Probar formulario completo
- Verificar navegación
- Probar responsividad

### Test Manuales
- Navegadores: Chrome, Firefox, Safari, Edge
- Dispositivos: iPhone, Android, Tablet
- Velocidad: Conexiones lentas
- Accesibilidad: WCAG 2.1

## Analytics & Tracking

### Google Analytics
```html
<!-- Agregar al head -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_ID');
</script>
```

### Conversiones a Rastrear
- Clics en "Reservar"
- Envío de formulario
- Tiempo en sitio
- Scroll profundo

## Mantenimiento

### Semanal
- Revisar contactos nuevos
- Monitorear errores

### Mensual
- Actualizar destinos/paquetes
- Revisar analytics
- Copias de seguridad

### Trimestral
- Actualizar contenido
- Revisar nuevas destinos
- Mejoras de UI/UX

## Contacto para Soporte

Para implementaciones personalizadas o mejoras contacta con el equipo de desarrollo.

---

**Última actualización**: Febrero 2026
