# Guía de Configuración del Formulario de Contacto

El formulario de contacto actualmente está configurado para mostrar notificaciones visuales, pero **no está conectado a un servidor real** para guardar los datos.

Aquí están las opciones más comunes y fáciles para hacerlo funcional:

## Opción 1: FormSubmit.co (RECOMENDADO - Gratis)

### Ventajas
✅ Gratis y sin límite de formularios
✅ No requiere backend propio
✅ Recibe emails con los mensajes
✅ Mensajes de confirmación automáticos
✅ Redireccionamiento personalizado

### Pasos para implementar

#### 1. Actualizar el formulario en `index.html`

Busca esta línea:
```html
<form class="contacto-form" id="formulario-contacto">
```

Cámbiala por:
```html
<form class="contacto-form" action="https://formsubmit.co/TU@EMAIL.COM" method="POST">
```

Reemplaza `TU@EMAIL.COM` con tu email real ej: `info@viajamundo.com`

#### 2. Agregar configuración adicional dentro del formulario

Después de `<form ... >` agrega (antes del primer input):
```html
<!-- Configuración de FormSubmit -->
<input type="hidden" name="_captcha" value="false">
<input type="hidden" name="_next" value="https://tusitio.com/gracias.html">
<input type="hidden" name="_subject" value="Nuevo contacto de ViajaMundo">
```

#### 3. Cambiar nombres de inputs

FormSubmit necesita nombres específicos. Actualiza los inputs así:

```html
<div class="form-group">
    <input type="text" name="Nombre" placeholder="Tu Nombre" required>
</div>
<div class="form-group">
    <input type="email" name="Email" placeholder="Tu Email" required>
</div>
<div class="form-group">
    <input type="tel" name="Teléfono" placeholder="Tu Teléfono" required>
</div>
<div class="form-group">
    <select name="Destino" required>
        <option value="">Selecciona un destino</option>
        <option value="Perú">Perú</option>
        <option value="Maldivas">Maldivas</option>
        <option value="París">París</option>
        <option value="Costa Rica">Costa Rica</option>
        <option value="Marruecos">Marruecos</option>
        <option value="Japón">Japón</option>
    </select>
</div>
<div class="form-group full-width">
    <textarea name="Mensaje" placeholder="Tu mensaje" rows="5" required></textarea>
</div>
```

#### 4. Botón de envío

Cambia:
```html
<button type="submit" class="btn btn-primary">Enviar Mensaje</button>
```

#### 5. JavaScript (Si usas FormSubmit)

Ya no necesitas validación personalizada, pero puedes agregar:

```javascript
document.getElementById('formulario-contacto').addEventListener('submit', function() {
    // Mostrar mensaje mientras se envía
    mostrarNotificacion('Enviando tu mensaje...', 'info');
});
```

## Opción 2: EmailJS (Alternativa con JavaScript)

### Ventajas
✅ Control total desde el navegador
✅ Usar tu propia cuenta de email
✅ Respuestas automáticas
✅ Personalización total

### Pasos para implementar

#### 1. Crear cuenta en EmailJS

1. Ve a https://www.emailjs.com
2. Regístrate (es gratis)
3. Copia tu `Service ID`, `Template ID` y `Public Key`

#### 2. Agregar librería a `index.html`

En el `<head>` añade:
```html
<script type="text/javascript" src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/index.min.js"></script>
```

#### 3. Crear plantilla de email en EmailJS

En el panel de EmailJS, crea una plantilla con variables:
```
Nombre: {{Nombre}}
Email: {{Email}}
Teléfono: {{Teléfono}}
Destino: {{Destino}}
Mensaje: {{Mensaje}}
Fecha: {{fecha}}
```

#### 4. Actualizar `js/main.js`

Reemplaza la función `manejarEnvioFormulario` con:

```javascript
// Inicializar EmailJS
emailjs.init("TU_PUBLIC_KEY");

function manejarEnvioFormulario(form) {
    const nombre = form.querySelector('input[type="text"]').value;
    const email = form.querySelector('input[type="email"]').value;
    const telefono = form.querySelector('input[type="tel"]').value;
    const destino = form.querySelector('select').value;
    const mensaje = form.querySelector('textarea').value;

    if (!nombre || !email || !telefono || !destino || !mensaje) {
        mostrarNotificacion('Por favor, completa todos los campos', 'error');
        return;
    }

    if (!validarEmail(email)) {
        mostrarNotificacion('Por favor, ingresa un email válido', 'error');
        return;
    }

    // Enviar email
    emailjs.send("TU_SERVICE_ID", "TU_TEMPLATE_ID", {
        Nombre: nombre,
        Email: email,
        Teléfono: telefono,
        Destino: destino,
        Mensaje: mensaje,
        fecha: new Date().toLocaleString('es-ES')
    })
    .then(function(response) {
        mostrarNotificacion('¡Mensaje enviado correctamente!', 'exito');
        form.reset();
    }, function(error) {
        mostrarNotificacion('Error al enviar. Intenta de nuevo.', 'error');
        console.error('Error:', error);
    });
}
```

Reemplaza:
- `TU_PUBLIC_KEY` 
- `TU_SERVICE_ID`
- `TU_TEMPLATE_ID`

Con tus valores reales de EmailJS.

## Opción 3: Backend Personalizado (PHP)

### Crear archivo `php/procesar-contacto.php`

```php
<?php
// Habilitar CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Obtener datos POST
$data = json_decode(file_get_contents('php://input'), true);

// Validaciones
if (empty($data['nombre']) || empty($data['email']) || empty($data['telefono']) || 
    empty($data['destino']) || empty($data['mensaje'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Todos los campos son requeridos']);
    exit;
}

// Validar email
if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'Email inválido']);
    exit;
}

// Guardar en base de datos (implementar según tu BD)
// $nombre = htmlspecialchars($data['nombre']);
// $email = htmlspecialchars($data['email']);
// ... guardar en BD

// Enviar email
$para = 'info@tuagencia.com';
$asunto = 'Nuevo contacto de ' . $data['nombre'];
$mensaje = "Nombre: " . $data['nombre'] . "\n";
$mensaje .= "Email: " . $data['email'] . "\n";
$mensaje .= "Teléfono: " . $data['telefono'] . "\n";
$mensaje .= "Destino: " . $data['destino'] . "\n";
$mensaje .= "Mensaje: " . $data['mensaje'] . "\n";

$headers = "From: " . $data['email'];

mail($para, $asunto, $mensaje, $headers);

// Respuesta
echo json_encode(['exito' => true, 'mensaje' => 'Contacto enviado']);
?>
```

### Actualizar `js/main.js`

```javascript
function manejarEnvioFormulario(form) {
    const nombre = form.querySelector('input[type="text"]').value;
    const email = form.querySelector('input[type="email"]').value;
    const telefono = form.querySelector('input[type="tel"]').value;
    const destino = form.querySelector('select').value;
    const mensaje = form.querySelector('textarea').value;

    if (!nombre || !email || !telefono || !destino || !mensaje) {
        mostrarNotificacion('Por favor, completa todos los campos', 'error');
        return;
    }

    if (!validarEmail(email)) {
        mostrarNotificacion('Por favor, ingresa un email válido', 'error');
        return;
    }

    // Enviar al servidor
    fetch('php/procesar-contacto.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            nombre, email, telefono, destino, mensaje
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.exito) {
            mostrarNotificacion('¡Mensaje enviado correctamente!', 'exito');
            form.reset();
        } else {
            mostrarNotificacion('Error: ' + data.error, 'error');
        }
    })
    .catch(error => {
        mostrarNotificacion('Error al enviar el mensaje', 'error');
        console.error('Error:', error);
    });
}
```

## Comparativa de Opciones

| Opción | Costo | Configuración | Confiabilidad | Recomendación |
|--------|-------|---------------|---------------|--------------|
| FormSubmit.co | Gratis | ⭐⭐ Fácil | ⭐⭐⭐⭐⭐ | **MEJOR** |
| EmailJS | Gratis | ⭐⭐⭐ Medio | ⭐⭐⭐⭐ | Buena |
| Backend PHP | Gratis | ⭐⭐⭐⭐⭐ Difícil | ⭐⭐⭐⭐⭐ | Para expertos |

## Checklist de Implementación

- [ ] Elegir opción de envío de formulario
- [ ] Actualizar `index.html` con configuración
- [ ] Actualizar `js/main.js` si necesario
- [ ] Probar con un formulario de prueba
- [ ] Verificar que llega el email
- [ ] Configurar mensaje de confirmación automático
- [ ] Revisar spam/junk si no llega
- [ ] Documentar credenciales (guardar en lugar seguro)

## Solución de Problemas

### FormSubmit.co - No llega email
1. Verifica que el email sea correcto
2. Revisa carpeta de spam
3. Prueba desde otra navegador
4. Asegúrate que no hayas bloqueado emails

### EmailJS - Error de credenciales
1. Verifica Public Key, Service ID y Template ID
2. Asegúrate que estén en el lado correcto (client-side)
3. Revisa que el Template ID exista en tu cuenta

### Backend PHP - Error 500
1. Verifica permisos del servidor
2. Revisa logs de error del servidor
3. Asegúrate que PHP esté habilitado

---

**Última actualización**: Febrero 2026
