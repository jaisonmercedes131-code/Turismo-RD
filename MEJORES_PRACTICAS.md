# Mejores Prácticas de Desarrollo

## 1. HTML - Estructura Semántica

✅ **CORRECTO:**
```html
<header>
    <nav><!-- navegación --></nav>
</header>
<main>
    <section id="destinos">
        <article class="destino-card">
            <h2>Nombre del Destino</h2>
            <p>Descripción</p>
        </article>
    </section>
</main>
<footer><!-- pie de página --></footer>
```

❌ **INCORRECTO:**
```html
<div class="header">
    <div class="nav"><!-- navegación --></div>
</div>
<div class="main">
    <div class="section">
        <div class="destino-card">
            <div class="titulo">Nombre</div>
        </div>
    </div>
</div>
```

## 2. CSS - Metodología BEM (Block Element Modifier)

✅ **CORRECTO:**
```css
.destino-card { }              /* Block */
.destino-card__imagen { }      /* Element */
.destino-card__titulo { }      /* Element */
.destino-card--destacado { }   /* Modifier */

.destino-card:hover { }        /* Pseudoclase */
```

❌ **INCORRECTO:**
```css
.destino { }
.destino .imagen { }
.destino .titulo { }
.destino.big { }
```

## 3. JavaScript - Nombres Descriptivos

✅ **CORRECTO:**
```javascript
function validarEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

const usuarioNombre = 'Juan';
const esActivo = true;
```

❌ **INCORRECTO:**
```javascript
function v(e) {
    const r = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return r.test(e);
}

const x = 'Juan';
const a = true;
```

## 4. Organización de Carpetas - Estructura Escalable

```
agencia-turismo/
├── index.html              # Página principal
├── paginas/                # Páginas secundarias
│   ├── destino-detalle.html
│   ├── paquetes.html
│   └── contacto.html
├── css/
│   ├── base.css            # Reset, variables, fuentes
│   ├── layout.css          # Header, footer, grid
│   ├── componentes.css     # Botones, cards, formularios
│   └── utilidades.css      # Clases helper
├── js/
│   ├── main.js             # Script principal (carga todo)
│   ├── utils/
│   │   ├── validacion.js
│   │   └── notificacion.js
│   ├── modulos/
│   │   ├── navegacion.js
│   │   └── formularios.js
│   └── api/
│       └── destinos.js
├── img/
│   ├── destinos/
│   ├── paquetes/
│   └── testimonios/
├── assets/
│   └── fonts/
├── README.md
├── IMPLEMENTACION.md
└── MEJORES_PRACTICAS.md
```

## 5. Control de Versiones - Git

```bash
# Estructura de commits
git commit -m "feat: agregar formulario de contacto"
git commit -m "fix: corregir responsive en móvil"
git commit -m "docs: actualizar README"
git commit -m "style: formatear código"
git commit -m "refactor: mejorar lógica de validación"
```

## 6. Validación de Formularios

### Cliente (JavaScript)
```javascript
// Tipo de validación
function validarFormulario(formulario) {
    const campos = {
        nombre: { requerido: true, minimo: 3 },
        email: { requerido: true, tipo: 'email' },
        telefono: { requerido: true, patron: /^\d{10}$/ }
    };
    
    return Object.keys(campos).every(campo => {
        const valor = formulario[campo].value;
        const reglas = campos[campo];
        
        if (reglas.requerido && !valor) return false;
        if (reglas.minimo && valor.length < reglas.minimo) return false;
        if (reglas.tipo === 'email' && !validarEmail(valor)) return false;
        if (reglas.patron && !reglas.patron.test(valor)) return false;
        
        return true;
    });
}
```

### Servidor (Necesario!)
```php
// Siempre validar en servidor
if (empty($_POST['email']) || !filter_var($_POST['email'], FILTER_VALIDATE_EMAIL)) {
    die('Email inválido');
}
```

## 7. Accesibilidad (a11y)

✅ **Prácticas recomendadas:**
```html
<!-- Usar atributos alt en imágenes -->
<img src="destino.jpg" alt="Playas de Maldivas">

<!-- Usar labels para inputs -->
<label for="nombre">Nombre:</label>
<input type="text" id="nombre" name="nombre">

<!-- Usar heading correctamente (h1 > h2 > h3) -->
<h1>Título Principal</h1>
<h2>Subtítulo</h2>

<!-- Usar role y aria -->
<button role="button" aria-label="Cerrar menú">×</button>

<!-- Colores con suficiente contraste -->
<!-- Ratio mínimo 4.5:1 para texto pequeño -->
```

## 8. Performance

### Imágenes
```html
<!-- Responsive images -->
<picture>
  <source srcset="destino-small.webp" media="(max-width: 600px)">
  <source srcset="destino-large.webp" media="(min-width: 601px)">
  <img src="destino.jpg" alt="Destino">
</picture>

<!-- Lazy loading -->
<img src="destino.jpg" alt="Destino" loading="lazy">
```

### CSS
```css
/* Usar variables para reducir repetición */
:root {
    --spacing-small: 8px;
    --spacing-medium: 16px;
    --spacing-large: 32px;
}

/* Agrupar selectores similares */
h1, h2, h3, h4, h5, h6 {
    font-family: 'Segoe UI', sans-serif;
    font-weight: 700;
    margin-bottom: 10px;
}
```

### JavaScript
```javascript
// Debounce para eventos frecuentes
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// Usar en búsqueda
window.addEventListener('input', debounce(buscarDestino, 300));

// Event delegation en lugar de múltiples listeners
document.addEventListener('click', (e) => {
    if (e.target.matches('.boton')) {
        manejarClick(e);
    }
});
```

## 9. Nombres de Clases y IDs

```html
<!-- ✅ CORRECTO: Descriptivos, en minúsculas, con guiones -->
<div class="destino-card">
    <h2 class="destino-card__titulo">Perú</h2>
    <p class="destino-card__descripcion">...</p>
    <button class="destino-card__boton-primario">Reservar</button>
</div>

<!-- ❌ INCORRECTO: Ambiguos, abreviados, sin estándar -->
<div class="card">
    <h2 class="Title">Perú</h2>
    <p class="desc">...</p>
    <button class="btn1">Res</button>
</div>
```

## 10. Colores - Sistema de Diseño

```css
:root {
    /* Colores principales */
    --color-primary: #ff6b6b;
    --color-primary-light: #ff9494;
    --color-primary-dark: #c92a2a;
    
    /* Colores secundarios */
    --color-secondary: #4ecdc4;
    --color-secondary-light: #8fe4e1;
    --color-secondary-dark: #248b89;
    
    /* Neutrales */
    --color-blanco: #ffffff;
    --color-gris-claro: #f5f5f5;
    --color-gris-medio: #cccccc;
    --color-gris-oscuro: #666666;
    --color-negro: #1a1a1a;
    
    /* Estados */
    --color-exito: #4caf50;
    --color-advertencia: #ff9800;
    --color-error: #f44336;
    --color-info: #2196f3;
    
    /* Espaciado */
    --spacing-xs: 4px;
    --spacing-sm: 8px;
    --spacing-md: 16px;
    --spacing-lg: 24px;
    --spacing-xl: 32px;
    --spacing-2xl: 48px;
    
    /* Bordes redondeados */
    --radius-sm: 4px;
    --radius-md: 8px;
    --radius-lg: 12px;
    --radius-full: 50%;
    
    /* Sombras */
    --shadow-sm: 0 2px 4px rgba(0, 0, 0, 0.1);
    --shadow-md: 0 4px 8px rgba(0, 0, 0, 0.15);
    --shadow-lg: 0 10px 30px rgba(0, 0, 0, 0.2);
    
    /* Tipografía */
    --font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    --font-size-sm: 12px;
    --font-size-md: 16px;
    --font-size-lg: 20px;
    --font-size-xl: 24px;
    
    /* Transiciones */
    --transition: all 0.3s ease;
}
```

## 11. Responsive Design - Breakpoints

```css
/* Mobile First */
.destinos-grid {
    display: grid;
    grid-template-columns: 1fr;
}

/* Tablet */
@media (min-width: 768px) {
    .destinos-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

/* Desktop */
@media (min-width: 1024px) {
    .destinos-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

/* Large screens */
@media (min-width: 1440px) {
    .container {
        max-width: 1400px;
    }
}
```

## 12. Comentarios y Documentación

```javascript
/**
 * Valida si un email cumple con el formato correcto
 * @param {string} email - El email a validar
 * @returns {boolean} True si es válido, false en caso contrario
 * 
 * @example
 * validarEmail('usuario@example.com') // returns true
 * validarEmail('usuario@invalid') // returns false
 */
function validarEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ====================== SECCIÓN DE NAVEGACIÓN ======================
// Maneja la lógica del menú responsivo
```

## 13. Testing - Checklist

- [ ] Formulario con datos válidos
- [ ] Formulario con campos incompletos
- [ ] Formulario con email inválido
- [ ] Navegación entre secciones (scroll suave)
- [ ] Menú hamburguesa en móvil
- [ ] Responsive en 320px, 768px, 1024px
- [ ] Botones funcionales
- [ ] Notificaciones visuales
- [ ] Velocidad de carga

---

**Última actualización**: Febrero 2026
