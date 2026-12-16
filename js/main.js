// ====================== DETECCIÓN DE DISPOSITIVO ======================
const isMobileDevice = /iPhone|iPad|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
const isTabletDevice = /iPad|Android(?!.*Mobile)/i.test(navigator.userAgent);
const deviceType = isMobileDevice ? (isTabletDevice ? 'tablet' : 'mobile') : 'desktop';

// Agregar clase al body para CSS condicional
document.documentElement.setAttribute('data-device', deviceType);
if (isMobileDevice) {
    document.body.classList.add('is-mobile');
}

// ====================== NAVEGACIÓN RESPONSIVA ======================
document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    // Asegurar que los iconos decorativos no sean anunciados por lectores de pantalla
    document.querySelectorAll('i[class*="fa"]').forEach(icon => {
        if (!icon.hasAttribute('aria-hidden')) {
            icon.setAttribute('aria-hidden', 'true');
        }
    });

    // Toggle menu en dispositivos móviles (actualiza aria-expanded para accesibilidad)
    menuToggle.addEventListener('click', function(e) {
        e.preventDefault();
        navMenu.classList.toggle('active');
        
        // Indicador visual
        menuToggle.classList.toggle('active');

        // Mantener aria-expanded sincronizado
        const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', (!expanded).toString());
    });

    // Cerrar menú al hacer clic en un enlace
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            menuToggle.classList.remove('active');
        });
    });

    // Cerrar menú cuando se toca fuera (mobile)
    if (isMobileDevice) {
        document.addEventListener('touchend', function(e) {
            if (!e.target.closest('.navbar')) {
                navMenu.classList.remove('active');
                menuToggle.classList.remove('active');
            }
        });
    }

    // Cambiar header mientras se desplaza
    let lastScrollY = 0;
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        const currentScrollY = window.scrollY;
        
        if (currentScrollY > 10) {
            header.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.15)';
        } else {
            header.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        }
        
        lastScrollY = currentScrollY;
    }, { passive: true }); // passive para mejor performance

    // Formulario de contacto
    const formularioContacto = document.getElementById('formulario-contacto');
    if (formularioContacto) {
        formularioContacto.addEventListener('submit', function(e) {
            e.preventDefault();
            manejarEnvioFormulario(this);
        });
    }

    // Contador animado de números
    observarElementosVisibles();

    // Manejo para botones 'learn-more' añadidos (reemplazo de anchors)
    document.querySelectorAll('.learn-more').forEach(btn => {
        btn.addEventListener('click', function(e) {
            // Placeholder: desplazar a sección relacionada si existe (data-target)
            const target = this.getAttribute('data-target');
            if (target && document.querySelector(target)) {
                const offset = 80;
                const top = document.querySelector(target).offsetTop - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });
});

// ====================== MANEJO DEL FORMULARIO ======================
function manejarEnvioFormulario(form) {
    const nombre = form.querySelector('input[type="text"]').value.trim();
    const email = form.querySelector('input[type="email"]').value.trim();
    const telefono = form.querySelector('input[type="tel"]').value.trim();
    const destino = form.querySelector('select').value;
    const mensaje = form.querySelector('textarea').value.trim();

    // Validación básica
    if (!nombre || !email || !telefono || !destino || !mensaje) {
        mostrarNotificacion('Por favor, completa todos los campos', 'error');
        return;
    }

    // Validación de email
    if (!validarEmail(email)) {
        mostrarNotificacion('Por favor, ingresa un email válido', 'error');
        return;
    }

    // Envío a backend
    enviarContactoPorAPI(nombre, email, telefono, destino, mensaje)
        .then(() => {
            mostrarNotificacion('✅ Mensaje enviado correctamente! Nuestro equipo se pondrá en contacto pronto.', 'exito');
            form.reset();
        })
        .catch(error => {
            mostrarNotificacion(error.message || 'No fue posible enviar el mensaje. Inténtalo nuevamente.', 'error');
        });
}

// ====================== ENVIAR CONTACTO A API ======================
function enviarContactoPorAPI(nombre, email, telefono, destino, mensaje) {
    return fetch('/api/contactos', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            nombre,
            email,
            telefono,
            destino,
            mensaje
        })
    })
    .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data.error || 'No fue posible enviar el mensaje');
        }
        return data;
    });
}

// ====================== VALIDACIÓN DE EMAIL ======================
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// ====================== NOTIFICACIONES ======================
function mostrarNotificacion(mensaje, tipo) {
    const notificacion = document.createElement('div');
    notificacion.className = `notificacion notificacion-${tipo}`;
    notificacion.textContent = mensaje;
    
    const posicion = isMobileDevice ? '10px' : '20px';
    const estilos = `
        position: fixed;
        top: ${posicion};
        right: ${posicion};
        padding: 16px 20px;
        border-radius: 8px;
        font-weight: 600;
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
        background-color: ${tipo === 'exito' ? '#4caf50' : '#f44336'};
        color: white;
        box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
        max-width: 90%;
        font-size: ${isMobileDevice ? '0.9rem' : '1rem'};
    `;
    
    notificacion.setAttribute('style', estilos);
    document.body.appendChild(notificacion);

    // Remover notificación después de 4 segundos
    setTimeout(() => {
        notificacion.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notificacion.remove(), 300);
    }, 4000);
}

// ====================== ANIMACIÓN DE ELEMENTOS VISIBLES ======================
function observarElementosVisibles() {
    const elementosAnimables = document.querySelectorAll('.destino-card, .paquete-card, .testimonio-card, .ventaja-card');
    
    // Ajustar threshold para mobile
    const umbral = isMobileDevice ? 0.05 : 0.1;
    
    const opciones = {
        threshold: umbral,
        rootMargin: '0px 0px -50px 0px'
    };

    const observador = new IntersectionObserver(function(entradas) {
        entradas.forEach(entrada => {
            if (entrada.isIntersecting) {
                entrada.target.style.animation = 'fadeIn 0.6s ease-out forwards';
                observador.unobserve(entrada.target);
            }
        });
    }, opciones);

    elementosAnimables.forEach(elemento => {
        elemento.style.opacity = '0';
        observador.observe(elemento);
    });
}

// ====================== CARRUSELES DE GALERÍA ======================
const galeriaGrid = document.querySelector('.galeria-grid');
const inputGaleria = document.getElementById('inputGaleria');
const botonAgregarFotoGaleria = document.getElementById('btnAgregarFotoGaleria');
const tarjetaAgregarFotoGaleria = botonAgregarFotoGaleria && botonAgregarFotoGaleria.closest('.galeria-item');
const claveFotosGaleria = 'rdTurismoFotosGaleria';
const claveCambiosGaleria = 'rdTurismoCambiosGaleria';
const editorGaleria = document.getElementById('galeriaEditor');
const formularioEditorGaleria = document.getElementById('galeriaEditorForm');
const nombreEditorGaleria = document.getElementById('galeriaNombre');
const ubicacionEditorGaleria = document.getElementById('galeriaUbicacion');
const archivoEditorGaleria = document.getElementById('galeriaArchivo');
let tarjetaGaleriaEnEdicion = null;

function leerFotosGaleria() {
    const fotosGuardadas = localStorage.getItem(claveFotosGaleria);
    if (!fotosGuardadas) return [];

    const fotos = JSON.parse(fotosGuardadas);
    if (!Array.isArray(fotos)) throw new Error('El formato de las fotos guardadas no es válido');
    return fotos.map((foto, index) => ({
        id: typeof foto.id === 'string' && foto.id ? foto.id : `foto-local-${index}`,
        nombre: typeof foto.nombre === 'string' ? foto.nombre : 'Foto agregada',
        ubicacion: typeof foto.ubicacion === 'string' ? foto.ubicacion : 'Foto agregada',
        dataUrl: typeof foto.dataUrl === 'string' ? foto.dataUrl : ''
    }));
}

function leerCambiosGaleria() {
    const cambiosGuardados = localStorage.getItem(claveCambiosGaleria);
    if (!cambiosGuardados) return {};

    const cambios = JSON.parse(cambiosGuardados);
    if (!cambios || typeof cambios !== 'object' || Array.isArray(cambios)) {
        throw new Error('El formato de cambios de la galería no es válido');
    }
    return cambios;
}

function agregarControlesGaleria(tarjeta) {
    const acciones = document.createElement('div');
    acciones.className = 'galeria-actions';

    const editar = document.createElement('button');
    editar.type = 'button';
    editar.className = 'galeria-action-button';
    editar.textContent = '✏️ Editar';
    editar.setAttribute('aria-label', 'Editar foto');
    editar.addEventListener('click', function(event) {
        event.stopPropagation();
        abrirEditorGaleria(tarjeta);
    });

    const eliminar = document.createElement('button');
    eliminar.type = 'button';
    eliminar.className = 'galeria-action-button galeria-action-delete';
    eliminar.textContent = '🗑️ Eliminar';
    eliminar.setAttribute('aria-label', 'Eliminar foto');
    eliminar.addEventListener('click', function(event) {
        event.stopPropagation();
        eliminarFotoGaleria(tarjeta);
    });

    acciones.append(editar, eliminar);
    tarjeta.appendChild(acciones);
}

function actualizarTarjetaGaleria(tarjeta, foto) {
    const titulo = tarjeta.querySelector('.galeria-overlay h4');
    const ubicacion = tarjeta.querySelector('.galeria-overlay p');
    const imagen = tarjeta.querySelector('.galeria-image');
    if (titulo) titulo.textContent = foto.nombre;
    if (ubicacion) ubicacion.textContent = foto.ubicacion;
    if (foto.dataUrl && imagen) {
        imagen.style.backgroundImage = `url("${foto.dataUrl}")`;
        imagen.style.backgroundSize = 'cover';
        imagen.style.backgroundPosition = 'center';
    }
}

function crearTarjetaFotoGaleria(foto) {
    if (!foto || typeof foto.dataUrl !== 'string' || !foto.dataUrl || typeof foto.nombre !== 'string') return null;

    const tarjeta = document.createElement('div');
    tarjeta.className = 'galeria-item galeria-foto-agregada';
    tarjeta.dataset.galleryId = foto.id;
    tarjeta.dataset.galleryType = 'custom';

    const imagen = document.createElement('div');
    imagen.className = 'galeria-image';
    imagen.style.backgroundImage = `url("${foto.dataUrl}")`;
    imagen.style.backgroundSize = 'cover';
    imagen.style.backgroundPosition = 'center';

    const overlay = document.createElement('div');
    overlay.className = 'galeria-overlay';
    const nombre = document.createElement('h4');
    nombre.textContent = foto.nombre;
    const ubicacion = document.createElement('p');
    ubicacion.textContent = foto.ubicacion;
    overlay.append(nombre, ubicacion);
    imagen.appendChild(overlay);
    tarjeta.appendChild(imagen);
    agregarControlesGaleria(tarjeta);

    return tarjeta;
}

function abrirEditorGaleria(tarjeta) {
    tarjetaGaleriaEnEdicion = tarjeta;
    nombreEditorGaleria.value = tarjeta.querySelector('.galeria-overlay h4').textContent;
    ubicacionEditorGaleria.value = tarjeta.querySelector('.galeria-overlay p').textContent;
    archivoEditorGaleria.value = '';
    editorGaleria.hidden = false;
    nombreEditorGaleria.focus();
}

function cerrarEditorGaleria() {
    editorGaleria.hidden = true;
    formularioEditorGaleria.reset();
    tarjetaGaleriaEnEdicion = null;
}

function guardarEdicionGaleria(dataUrl) {
    const tarjeta = tarjetaGaleriaEnEdicion;
    if (!tarjeta) return;

    const fotoActualizada = {
        id: tarjeta.dataset.galleryId,
        nombre: nombreEditorGaleria.value.trim(),
        ubicacion: ubicacionEditorGaleria.value.trim()
    };

    try {
        if (tarjeta.dataset.galleryType === 'custom') {
            const fotos = leerFotosGaleria();
            const indice = fotos.findIndex(foto => foto.id === fotoActualizada.id);
            if (indice < 0) throw new Error('No se encontró la foto seleccionada');
            fotos[indice] = {
                ...fotos[indice],
                ...fotoActualizada,
                dataUrl: dataUrl || fotos[indice].dataUrl
            };
            localStorage.setItem(claveFotosGaleria, JSON.stringify(fotos));
        } else {
            const cambios = leerCambiosGaleria();
            cambios[fotoActualizada.id] = {
                ...(cambios[fotoActualizada.id] || {}),
                ...fotoActualizada
            };
            if (dataUrl) cambios[fotoActualizada.id].dataUrl = dataUrl;
            localStorage.setItem(claveCambiosGaleria, JSON.stringify(cambios));
        }

        actualizarTarjetaGaleria(tarjeta, { ...fotoActualizada, dataUrl });
        cerrarEditorGaleria();
    } catch (error) {
        console.error('No se pudieron guardar los cambios de la foto:', error);
        alert('No se pudieron guardar los cambios. Verifica el espacio disponible en el almacenamiento del navegador.');
    }
}

function eliminarFotoGaleria(tarjeta) {
    if (!confirm('¿Seguro que quieres eliminar esta foto?')) return;

    const id = tarjeta.dataset.galleryId;
    try {
        if (tarjeta.dataset.galleryType === 'custom') {
            const fotos = leerFotosGaleria().filter(foto => foto.id !== id);
            localStorage.setItem(claveFotosGaleria, JSON.stringify(fotos));
        } else {
            const cambios = leerCambiosGaleria();
            cambios[id] = { ...(cambios[id] || {}), eliminada: true };
            localStorage.setItem(claveCambiosGaleria, JSON.stringify(cambios));
        }
        tarjeta.remove();
    } catch (error) {
        console.error('No se pudo eliminar la foto de la galería:', error);
        alert('No se pudo eliminar la foto. Verifica el almacenamiento del navegador.');
    }
}

if (galeriaGrid && inputGaleria && botonAgregarFotoGaleria && tarjetaAgregarFotoGaleria) {
    const tarjetasBaseGaleria = Array.from(galeriaGrid.querySelectorAll('.galeria-item:not(.galeria-add-item)'));
    let cambiosBaseGaleria = {};
    try {
        cambiosBaseGaleria = leerCambiosGaleria();
    } catch (error) {
        console.error('No se pudieron cargar los cambios guardados de la galería:', error);
    }

    tarjetasBaseGaleria.forEach((tarjeta, index) => {
        tarjeta.dataset.galleryId = tarjeta.dataset.galleryId || `base-${index}`;
        tarjeta.dataset.galleryType = 'base';
        const cambio = cambiosBaseGaleria[tarjeta.dataset.galleryId];
        if (cambio && cambio.eliminada) {
            tarjeta.remove();
            return;
        }
        if (cambio) actualizarTarjetaGaleria(tarjeta, cambio);
        agregarControlesGaleria(tarjeta);
    });

    try {
        leerFotosGaleria().forEach(foto => {
            const tarjeta = crearTarjetaFotoGaleria(foto);
            if (tarjeta) galeriaGrid.insertBefore(tarjeta, tarjetaAgregarFotoGaleria);
        });
    } catch (error) {
        console.error('No se pudieron cargar las fotos guardadas de la galería:', error);
    }

    botonAgregarFotoGaleria.addEventListener('click', function(event) {
        event.stopPropagation();
        inputGaleria.click();
    });

    inputGaleria.addEventListener('change', function() {
        const archivo = inputGaleria.files && inputGaleria.files[0];
        inputGaleria.value = '';
        if (!archivo) return;
        if (!archivo.type.startsWith('image/')) {
            alert('Selecciona un archivo de imagen.');
            return;
        }

        const lector = new FileReader();
        lector.addEventListener('load', function() {
            if (typeof lector.result !== 'string') {
                alert('No se pudo leer la imagen seleccionada.');
                return;
            }

            let fotos;
            try {
                fotos = leerFotosGaleria();
                const nuevaFoto = {
                    id: `foto-${Date.now()}-${Math.random().toString(36).slice(2)}`,
                    nombre: archivo.name,
                    ubicacion: '',
                    dataUrl: lector.result
                };
                localStorage.setItem(claveFotosGaleria, JSON.stringify([...fotos, nuevaFoto]));

                const tarjeta = crearTarjetaFotoGaleria(nuevaFoto);
                if (tarjeta) galeriaGrid.insertBefore(tarjeta, tarjetaAgregarFotoGaleria);
            } catch (error) {
                console.error('No se pudo guardar la foto en la galería:', error);
                alert('No se pudo guardar la foto. Verifica el espacio disponible en el almacenamiento del navegador.');
            }
        });
        lector.addEventListener('error', function() {
            alert('No se pudo leer la imagen seleccionada.');
        });
        lector.readAsDataURL(archivo);
    });

    galeriaGrid.querySelectorAll('.galeria-item:not(.galeria-add-item)').forEach((item, index) => {
        item.addEventListener('click', function() {
            abrirGaleriaModal(index);
        });
    });
}

if (formularioEditorGaleria) {
    formularioEditorGaleria.addEventListener('submit', function(event) {
        event.preventDefault();
        const archivo = archivoEditorGaleria.files && archivoEditorGaleria.files[0];
        if (!archivo) {
            guardarEdicionGaleria('');
            return;
        }
        if (!archivo.type.startsWith('image/')) {
            alert('Selecciona un archivo de imagen.');
            return;
        }

        const lector = new FileReader();
        lector.addEventListener('load', function() {
            if (typeof lector.result === 'string') guardarEdicionGaleria(lector.result);
            else alert('No se pudo leer la imagen seleccionada.');
        });
        lector.addEventListener('error', function() {
            alert('No se pudo leer la imagen seleccionada.');
        });
        lector.readAsDataURL(archivo);
    });

    document.getElementById('cancelarEdicionGaleria').addEventListener('click', cerrarEditorGaleria);
    editorGaleria.addEventListener('click', function(event) {
        if (event.target === editorGaleria) cerrarEditorGaleria();
    });
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && !editorGaleria.hidden) cerrarEditorGaleria();
    });
}

function abrirGaleriaModal(index) {
    // Reservado para la implementación del lightbox
}

// ====================== EFECTOS DE SCROLL SUAVE ======================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            const elemento = document.querySelector(href);
            const offset = 80; // Altura del header fixed
            const top = elemento.offsetTop - offset;
            
            window.scrollTo({
                top: top,
                behavior: 'smooth'
            });
        }
    });
});

// Evitar comportamiento por defecto en enlaces vacíos y marcar como botón accesible
document.querySelectorAll('a[href="#"]').forEach(a => {
    try {
        a.setAttribute('role', 'button');
        a.addEventListener('click', function(e) { e.preventDefault(); });
    } catch (err) {
        // silencioso
    }
});

// ====================== EFECTOS DE HOVER EN BOTONES ======================
document.querySelectorAll('.btn').forEach(boton => {
    boton.addEventListener('mouseenter', function(e) {
        const rect = this.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.style.position = 'absolute';
        ripple.style.left = (e.clientX - rect.left) + 'px';
        ripple.style.top = (e.clientY - rect.top) + 'px';
        ripple.style.width = '20px';
        ripple.style.height = '20px';
        ripple.style.background = 'rgba(255, 255, 255, 0.6)';
        ripple.style.borderRadius = '50%';
        ripple.style.transform = 'scale(0)';
        ripple.style.animation = 'ripple 0.6s ease-out';
        ripple.style.pointerEvents = 'none';
        
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
});

// ====================== CONTADOR DE ESTADÍSTICAS ======================
function animarNumeros() {
    const numeros = document.querySelectorAll('[data-numero]');
    
    numeros.forEach(elemento => {
        const valor = parseInt(elemento.getAttribute('data-numero'));
        let actual = 0;
        const incremento = Math.ceil(valor / 50);
        
        const intervalo = setInterval(() => {
            actual += incremento;
            if (actual >= valor) {
                elemento.textContent = valor;
                clearInterval(intervalo);
            } else {
                elemento.textContent = actual;
            }
        }, 20);
    });
}

// ====================== BÚSQUEDA DE DESTINOS ======================
function buscarDestino(termino) {
    const destinos = document.querySelectorAll('.destino-card');
    
    destinos.forEach(destino => {
        const titulo = destino.textContent.toLowerCase();
        
        if (titulo.includes(termino.toLowerCase())) {
            destino.style.display = 'block';
            destino.style.animation = 'fadeIn 0.3s ease-out';
        } else {
            destino.style.display = 'none';
        }
    });
}

// ====================== AGREGAR ANIMACIÓN CSS AL DOCUMENTO ======================
const estiloAnimaciones = document.createElement('style');
estiloAnimaciones.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    @keyframes slideOutRight {
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(estiloAnimaciones);

// ===== RESERVAS - Arreglo botón Reservar Ahora =====
const mapaPaquetes = {
  "Punta Cana Todo Incluido": 1,
  "Aventura en Samaná": 2,
  "Santo Domingo Cultural": 3,
  "Jarabacoa Eco-Aventura": 4,
  "Puerto Plata Familiar": 5,
  "La Romana Premium": 6
};
let paqueteActual = { id: 1, nombre: "", precio: 0 };
document.querySelectorAll('button[aria-label^="Reservar"]').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.paquete-card');
    const nombre = card ? card.querySelector('h3')?.textContent.trim() : "";
    const precioTexto = card ? card.querySelector('.precio')?.textContent : "0";
    const precio = parseFloat(precioTexto.replace(/[^0-9.]/g, "")) || 0;
    paqueteActual = { id: mapaPaquetes[nombre] || 1, nombre, precio };
    document.getElementById('reservaTitulo').textContent = 'Reservar: ' + nombre;
    document.getElementById('reservaPaqueteNombre').value = nombre;
    document.getElementById('reservaPrecio').value = '$' + precio;
    document.getElementById('reservaMensaje').textContent = '';
    document.getElementById('reservaModal').style.display = 'flex';
  });
});
document.getElementById('cerrarReserva')?.addEventListener('click', () => {
  document.getElementById('reservaModal').style.display = 'none';
});
document.getElementById('formularioReserva')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const personas = parseInt(document.getElementById('reservaPersonas').value) || 1;
  const datos = {
    usuario_nombre: document.getElementById('reservaNombre').value,
    usuario_email: document.getElementById('reservaEmail').value,
    paquete_id: paqueteActual.id,
    fecha_inicio: document.getElementById('reservaFechaInicio').value,
    fecha_fin: document.getElementById('reservaFechaFin').value,
    cantidad_personas: personas,
    precio_total: paqueteActual.precio * personas
  };
  try {
    const res = await fetch('http://localhost:3000/api/reservas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    const data = await res.json();
    if (res.ok) {
      document.getElementById('reservaMensaje').textContent = '✅ ¡Reserva creada exitosamente!';
      document.getElementById('reservaMensaje').style.color = 'green';
      setTimeout(() => { document.getElementById('reservaModal').style.display = 'none'; }, 1500);
    } else {
      document.getElementById('reservaMensaje').textContent = '❌ Error: ' + (data.error || 'No se pudo crear');
    }
  } catch (err) {
    document.getElementById('reservaMensaje').textContent = '❌ Error de conexión con el servidor';
  }
});