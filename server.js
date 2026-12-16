const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Load environment variables from .env when available
require('dotenv').config();
const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-jwt-secret-please-change';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').toLowerCase();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

// Middleware: require admin role (assumes authenticateToken ran before)
function requireAdmin(req, res, next) {
    if (!req.user) return res.status(401).json({ error: 'No autorizado' });
    // admin can be identified by role or by matching configured admin email
    if (req.user.rol === 'admin' || String(req.user.email || '').toLowerCase() === ADMIN_EMAIL) {
        return next();
    }
    return res.status(403).json({ error: 'Acceso restringido: admin requerido' });
}

// Middleware para verificar JWT en rutas protegidas
function authenticateToken(req, res, next) {
    const auth = req.headers['authorization'] || req.headers['Authorization'];
    if (!auth) return res.status(401).json({ error: 'Token no proporcionado' });
    const parts = auth.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ error: 'Formato de token inválido' });
    const token = parts[1];
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Token inválido o expirado' });
    }
}

// ====================== CONFIGURACIÓN MULTER (SUBIDA DE ARCHIVOS) ======================
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
    fileFilter: (req, file, cb) => {
        const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Solo se permiten imágenes (JPEG, PNG, GIF, WebP)'));
        }
    }
});

// ====================== MIDDLEWARES ======================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '.')));

// ====================== CONFIGURACIÓN BASE DE DATOS ======================
const DB_FILE = path.join(__dirname, 'db/viajamundo.db');

// Crear carpeta db si no existe
if (!fs.existsSync(path.join(__dirname, 'db'))) {
    fs.mkdirSync(path.join(__dirname, 'db'));
}

const db = new sqlite3.Database(DB_FILE, (err) => {
    if (err) {
        console.error('Error al conectar a la base de datos:', err);
    } else {
        console.log('✓ Conectado a SQLite:', DB_FILE);
        inicializarBaseDatos();
    }
});

// ====================== INICIALIZAR BASE DE DATOS ======================
function inicializarBaseDatos() {
    // Tabla de contactos
    db.run(`
        CREATE TABLE IF NOT EXISTS contactos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            email TEXT NOT NULL,
            telefono TEXT NOT NULL,
            destino TEXT NOT NULL,
            mensaje TEXT NOT NULL,
            estado TEXT DEFAULT 'sin_leer',
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
            fecha_respuesta DATETIME
        )
    `);

    // Tabla de usuarios
    db.run(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            rol TEXT DEFAULT 'usuario',
            telefono TEXT,
            ciudad TEXT,
            pais TEXT,
            bio TEXT,
            foto_url TEXT,
            linkedin_url TEXT,
            twitter_url TEXT,
            instagram_url TEXT,
            fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
            ultima_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Tabla de destinos
    db.run(`
        CREATE TABLE IF NOT EXISTS destinos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL UNIQUE,
            descripcion TEXT,
            pais TEXT,
            duracion_recomendada TEXT,
            precio_minimo DECIMAL,
            imagen_url TEXT,
            activo BOOLEAN DEFAULT 1,
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Tabla de paquetes
    db.run(`
        CREATE TABLE IF NOT EXISTS paquetes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL UNIQUE,
            descripcion TEXT,
            destino_id INTEGER,
            duracion INT,
            precio DECIMAL NOT NULL,
            incluye TEXT,
            activo BOOLEAN DEFAULT 1,
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (destino_id) REFERENCES destinos(id)
        )
    `);

    // Tabla de mensajes de chat
    db.run(`
        CREATE TABLE IF NOT EXISTS chat_mensajes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            usuario_id TEXT,
            tipo_mensaje TEXT DEFAULT 'usuario',
            contenido TEXT NOT NULL,
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Tabla de reservas
    db.run(`
        CREATE TABLE IF NOT EXISTS reservas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            usuario_nombre TEXT NOT NULL,
            usuario_email TEXT NOT NULL,
            paquete_id INTEGER,
            fecha_inicio DATE,
            fecha_fin DATE,
            cantidad_personas INT,
            precio_total DECIMAL,
            estado TEXT DEFAULT 'pendiente',
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (paquete_id) REFERENCES paquetes(id)
        )
    `);

    // Tabla de testimonios
    db.run(`
        CREATE TABLE IF NOT EXISTS testimonios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre_usuario TEXT NOT NULL,
            email_usuario TEXT,
            contenido TEXT NOT NULL,
            valoracion INT DEFAULT 5,
            aprobado BOOLEAN DEFAULT 0,
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Tabla de configuración de agencia
    db.run(`
        CREATE TABLE IF NOT EXISTS agencia_config (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre_agencia TEXT,
            descripcion TEXT,
            email_contacto TEXT,
            telefono TEXT,
            direccion TEXT,
            ciudad TEXT,
            pais TEXT,
            website TEXT,
            logo_url TEXT,
            banner_url TEXT,
            facebook_url TEXT,
            instagram_url TEXT,
            twitter_url TEXT,
            linkedin_url TEXT,
            youtube_url TEXT,
            whatsapp_numero TEXT,
            horario_atencion TEXT,
            moneda TEXT DEFAULT 'USD',
            fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Tabla de fotos de agencia
    db.run(`
        CREATE TABLE IF NOT EXISTS agencia_fotos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            url TEXT NOT NULL,
            tipo TEXT,
            fecha_carga DATETIME DEFAULT CURRENT_TIMESTAMP,
            activa BOOLEAN DEFAULT 1
        )
    `);

    // Insertar configuración por defecto si no existe
    db.get('SELECT COUNT(*) as count FROM agencia_config', (err, row) => {
        if (row && row.count === 0) {
            db.run(`
                INSERT INTO agencia_config (nombre_agencia, email_contacto, telefono, ciudad, pais)
                VALUES ('ViajaMundo', 'info@viajamundo.com', '+34 911 234 567', 'Madrid', 'España')
            `);
        }
    });

    // ====================== MIGRACIONES - AGREGAR COLUMNAS FALTANTES ======================
    // Agregar columnas a usuarios si no existen
    const addUserColumns = [
        'ALTER TABLE usuarios ADD COLUMN telefono TEXT',
        'ALTER TABLE usuarios ADD COLUMN ciudad TEXT',
        'ALTER TABLE usuarios ADD COLUMN pais TEXT',
        'ALTER TABLE usuarios ADD COLUMN bio TEXT',
        'ALTER TABLE usuarios ADD COLUMN foto_url TEXT',
        'ALTER TABLE usuarios ADD COLUMN linkedin_url TEXT',
        'ALTER TABLE usuarios ADD COLUMN twitter_url TEXT',
        'ALTER TABLE usuarios ADD COLUMN instagram_url TEXT',
        'ALTER TABLE usuarios ADD COLUMN ultima_actualizacion DATETIME'
    ];

    addUserColumns.forEach(column => {
        db.run(column, (err) => {
            // Ignorar errores de columna duplicada
            if (err && err.message.includes('duplicate')) {
                // Columna ya existe, ignorar
            }
        });
    });

    console.log('✓ Tablas de base de datos inicializadas');
}

// ====================== RUTAS - CONTACTOS ======================

// Obtener todos los contactos
app.get('/api/contactos', (req, res) => {
    db.all('SELECT * FROM contactos ORDER BY fecha_creacion DESC', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Crear nuevo contacto
app.post('/api/contactos', (req, res) => {
    const { nombre, email, telefono, destino, mensaje } = req.body;

    if (!nombre || !email || !telefono || !destino || !mensaje) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    const sql = `
        INSERT INTO contactos (nombre, email, telefono, destino, mensaje) 
        VALUES (?, ?, ?, ?, ?)
    `;

    db.run(sql, [nombre, email, telefono, destino, mensaje], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
            id: this.lastID,
            mensaje: 'Contacto creado exitosamente'
        });
    });
});

// Obtener un contacto
app.get('/api/contactos/:id', (req, res) => {
    db.get('SELECT * FROM contactos WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Contacto no encontrado' });
        }
        res.json(row);
    });
});

// Actualizar contacto
app.put('/api/contactos/:id', authenticateToken, (req, res) => {
    const { estado, fecha_respuesta } = req.body;
    
    db.run(
        'UPDATE contactos SET estado = ?, fecha_respuesta = ? WHERE id = ?',
        [estado, fecha_respuesta || new Date().toISOString(), req.params.id],
        function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ mensaje: 'Contacto actualizado' });
        }
    );
});

// Eliminar contacto
app.delete('/api/contactos/:id', authenticateToken, (req, res) => {
    db.run('DELETE FROM contactos WHERE id = ?', [req.params.id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Contacto no encontrado' });
        }
        res.json({ mensaje: 'Contacto eliminado' });
    });
});

// ====================== RUTAS - DESTINOS ======================

// Obtener todos los destinos
app.get('/api/destinos', (req, res) => {
    db.all('SELECT * FROM destinos WHERE activo = 1', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Obtener todos los destinos (incluyendo inactivos - para admin)
app.get('/api/destinos/admin/all', authenticateToken, (req, res) => {
    db.all('SELECT * FROM destinos ORDER BY fecha_creacion DESC', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Obtener un destino específico
app.get('/api/destinos/:id', (req, res) => {
    db.get('SELECT * FROM destinos WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Destino no encontrado' });
        }
        res.json(row);
    });
});

// Crear destino
app.post('/api/destinos', authenticateToken, (req, res) => {
    const { nombre, descripcion, pais, duracion_recomendada, precio_minimo, imagen_url } = req.body;

    const sql = `
        INSERT INTO destinos (nombre, descripcion, pais, duracion_recomendada, precio_minimo, imagen_url)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.run(sql, [nombre, descripcion, pais, duracion_recomendada, precio_minimo, imagen_url], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, mensaje: 'Destino creado exitosamente' });
    });
});

// Actualizar destino
app.put('/api/destinos/:id', authenticateToken, (req, res) => {
    const { nombre, descripcion, pais, duracion_recomendada, precio_minimo, imagen_url, activo } = req.body;
    db.run(
        `UPDATE destinos SET nombre = ?, descripcion = ?, pais = ?, duracion_recomendada = ?, precio_minimo = ?, imagen_url = ?, activo = ? WHERE id = ?`,
        [nombre, descripcion, pais, duracion_recomendada, precio_minimo, imagen_url, activo ? 1 : 0, req.params.id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'Destino no encontrado' });
            res.json({ mensaje: 'Destino actualizado exitosamente' });
        }
    );
});

// Eliminar destino
app.delete('/api/destinos/:id', authenticateToken, (req, res) => {
    db.run('DELETE FROM destinos WHERE id = ?', [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Destino no encontrado' });
        res.json({ mensaje: 'Destino eliminado' });
    });
});

// ====================== RUTAS - PAQUETES ======================

// Obtener todos los paquetes
app.get('/api/paquetes', (req, res) => {
    db.all(`
        SELECT p.*, d.nombre as destino_nombre 
        FROM paquetes p 
        LEFT JOIN destinos d ON p.destino_id = d.id 
        WHERE p.activo = 1
    `, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Obtener todos los paquetes (incluyendo inactivos - para admin)
app.get('/api/paquetes/admin/all', authenticateToken, (req, res) => {
    db.all(`
        SELECT p.*, d.nombre as destino_nombre 
        FROM paquetes p 
        LEFT JOIN destinos d ON p.destino_id = d.id 
        ORDER BY p.fecha_creacion DESC
    `, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Obtener un paquete específico
app.get('/api/paquetes/:id', (req, res) => {
    db.get('SELECT * FROM paquetes WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Paquete no encontrado' });
        }
        res.json(row);
    });
});

// Crear paquete
app.post('/api/paquetes', authenticateToken, (req, res) => {
    const { nombre, descripcion, destino_id, duracion, precio, incluye } = req.body;

    const sql = `
        INSERT INTO paquetes (nombre, descripcion, destino_id, duracion, precio, incluye)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.run(sql, [nombre, descripcion, destino_id, duracion, precio, incluye], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, mensaje: 'Paquete creado exitosamente' });
    });
});

// Actualizar paquete
app.put('/api/paquetes/:id', authenticateToken, (req, res) => {
    const { nombre, descripcion, destino_id, duracion, precio, incluye, activo } = req.body;
    db.run(
        `UPDATE paquetes SET nombre = ?, descripcion = ?, destino_id = ?, duracion = ?, precio = ?, incluye = ?, activo = ? WHERE id = ?`,
        [nombre, descripcion, destino_id, duracion, precio, incluye, activo ? 1 : 0, req.params.id],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'Paquete no encontrado' });
            res.json({ mensaje: 'Paquete actualizado exitosamente' });
        }
    );
});

// Eliminar paquete
app.delete('/api/paquetes/:id', authenticateToken, (req, res) => {
    db.run('DELETE FROM paquetes WHERE id = ?', [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Paquete no encontrado' });
        res.json({ mensaje: 'Paquete eliminado' });
    });
});

// (chat feature removed)

// ====================== RUTAS - USUARIOS ======================

// Registro de usuarios
app.post('/api/usuarios/registro', (req, res) => {
    const { nombre, email, password, telefono } = req.body || {};

    if (!nombre || !email || !password) {
        return res.status(400).json({ error: 'Nombre, email y password son requeridos' });
    }

    const emailClean = String(email).trim().toLowerCase();
    const passwordClean = String(password).trim();

    // Verificar si el email ya existe
    db.get('SELECT id FROM usuarios WHERE email = ?', [emailClean], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (row) {
            return res.status(400).json({ error: 'El email ya está registrado' });
        }

        // Insertar nuevo usuario
        const sql = `
            INSERT INTO usuarios (nombre, email, password, rol)
            VALUES (?, ?, ?, 'usuario')
        `;
        db.run(sql, [nombre, emailClean, passwordClean], function(err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({
                id: this.lastID,
                nombre,
                email: emailClean,
                rol: 'usuario',
                mensaje: 'Usuario registrado exitosamente'
            });
        });
    });
});

// Obtener todos los usuarios (solo admin)
app.get('/api/usuarios', authenticateToken, (req, res) => {
    db.all('SELECT id, nombre, email, rol, fecha_registro FROM usuarios', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Obtener perfil de un usuario
app.get('/api/usuarios/:id', (req, res) => {
    db.get('SELECT id, nombre, email, rol, telefono, ciudad, pais, bio, foto_url, linkedin_url, twitter_url, instagram_url FROM usuarios WHERE id = ?', [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        res.json(row);
    });
});

// Actualizar perfil de usuario
app.put('/api/usuarios/:id', (req, res) => {
    const { nombre, telefono, ciudad, pais, bio, foto_url, linkedin_url, twitter_url, instagram_url } = req.body;
    
    const sql = `
        UPDATE usuarios SET 
            nombre = ?, 
            telefono = ?, 
            ciudad = ?, 
            pais = ?, 
            bio = ?, 
            foto_url = ?, 
            linkedin_url = ?, 
            twitter_url = ?, 
            instagram_url = ?,
            ultima_actualizacion = CURRENT_TIMESTAMP
        WHERE id = ?
    `;

    db.run(sql, [nombre, telefono, ciudad, pais, bio, foto_url, linkedin_url, twitter_url, instagram_url, req.params.id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        res.json({ mensaje: 'Perfil actualizado exitosamente' });
    });
});

// ====================== RUTAS - ADMIN/LOGIN ======================

// Login (usuarios regulares o admin)
app.post('/api/admin/login', (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).json({ error: 'Email y password son requeridos' });
    }

    const emailClean = String(email).trim().toLowerCase();
    const passwordClean = String(password).trim();

    console.log(`[LOGIN] intento desde: ${emailClean}`);

    // Verificar si es el admin
    if (emailClean === ADMIN_EMAIL) {
        // Compare provided password with configured admin password
        if (passwordClean === ADMIN_PASSWORD) {
            const token = jwt.sign({ email: emailClean, rol: 'admin' }, JWT_SECRET, { expiresIn: '8h' });
            res.json({ token, usuario: { id: 1, nombre: 'Administrador', email: emailClean, rol: 'admin' } });
            return;
        } else {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }
    }

    // Verificar si es un usuario registrado
    db.get('SELECT * FROM usuarios WHERE email = ?', [emailClean], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) return res.status(401).json({ error: 'Credenciales inválidas' });

        const storedPassword = String(row.password || '');
        // Si la contraseña en la BD parece estar hasheada (bcrypt), compárala; si no, compara en texto
        if (storedPassword.startsWith('$2')) {
            bcrypt.compare(passwordClean, storedPassword, (bcryptErr, match) => {
                if (bcryptErr) return res.status(500).json({ error: bcryptErr.message });
                if (!match) return res.status(401).json({ error: 'Credenciales inválidas' });
                const token = jwt.sign({ id: row.id, email: row.email, rol: row.rol }, JWT_SECRET, { expiresIn: '8h' });
                res.json({ token, usuario: { id: row.id, nombre: row.nombre, email: row.email, rol: row.rol } });
            });
        } else {
            // Legacy plaintext password
            if (passwordClean === storedPassword) {
                const token = jwt.sign({ id: row.id, email: row.email, rol: row.rol }, JWT_SECRET, { expiresIn: '8h' });
                res.json({ token, usuario: { id: row.id, nombre: row.nombre, email: row.email, rol: row.rol } });
            } else {
                res.status(401).json({ error: 'Credenciales inválidas' });
            }
        }
    });
});

// ====================== RUTAS - CONFIGURACIÓN AGENCIA ======================

// Obtener configuración de agencia
app.get('/api/agencia/config', (req, res) => {
    db.get('SELECT * FROM agencia_config LIMIT 1', (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(row || {});
    });
});

// Actualizar configuración de agencia (solo admin)
app.put('/api/agencia/config', authenticateToken, (req, res) => {
    const {
        nombre_agencia, descripcion, email_contacto, telefono, direccion,
        ciudad, pais, website, facebook_url, instagram_url, twitter_url,
        linkedin_url, youtube_url, whatsapp_numero, horario_atencion, moneda
    } = req.body;

    const sql = `
        UPDATE agencia_config SET
            nombre_agencia = ?,
            descripcion = ?,
            email_contacto = ?,
            telefono = ?,
            direccion = ?,
            ciudad = ?,
            pais = ?,
            website = ?,
            facebook_url = ?,
            instagram_url = ?,
            twitter_url = ?,
            linkedin_url = ?,
            youtube_url = ?,
            whatsapp_numero = ?,
            horario_atencion = ?,
            moneda = ?,
            fecha_actualizacion = CURRENT_TIMESTAMP
        WHERE id = 1
    `;

    db.run(sql, [
        nombre_agencia, descripcion, email_contacto, telefono, direccion,
        ciudad, pais, website, facebook_url, instagram_url, twitter_url,
        linkedin_url, youtube_url, whatsapp_numero, horario_atencion, moneda
    ], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ mensaje: 'Configuración actualizada exitosamente' });
    });
});

// ====================== RUTAS - SUBIDA DE ARCHIVOS ======================

// Endpoint para subir archivos
app.post('/api/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No se subió ningún archivo' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({
        url: fileUrl,
        filename: req.file.filename,
        size: req.file.size,
        mensaje: 'Archivo subido exitosamente'
    });
});

// Servir archivos subidos
app.use('/uploads', express.static(uploadsDir));

// Obtener fotos de agencia
app.get('/api/agencia/fotos', (req, res) => {
    db.all('SELECT * FROM agencia_fotos WHERE activa = 1 ORDER BY fecha_carga DESC', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows || []);
    });
});

// Agregar foto (URL) a la galería
app.post('/api/agencia/fotos', authenticateToken, (req, res) => {
    const { nombre, url, tipo } = req.body;

    if (!nombre || !url) {
        return res.status(400).json({ error: 'Nombre y URL son requeridos' });
    }

    const sql = 'INSERT INTO agencia_fotos (nombre, url, tipo) VALUES (?, ?, ?)';
    db.run(sql, [nombre, url, tipo || 'general'], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, mensaje: 'Foto agregada exitosamente' });
    });
});

// Eliminar foto
app.delete('/api/agencia/fotos/:id', authenticateToken, (req, res) => {
    db.run('UPDATE agencia_fotos SET activa = 0 WHERE id = ?', [req.params.id], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Foto no encontrada' });
        }
        res.json({ mensaje: 'Foto eliminada' });
    });
});

// ====================== RUTAS - RESERVAS ======================

app.post('/api/reservas', (req, res) => {
    const { usuario_nombre, usuario_email, paquete_id, fecha_inicio, fecha_fin, cantidad_personas, precio_total } = req.body;

    const sql = `
        INSERT INTO reservas (usuario_nombre, usuario_email, paquete_id, fecha_inicio, fecha_fin, cantidad_personas, precio_total)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(sql, [usuario_nombre, usuario_email, paquete_id, fecha_inicio, fecha_fin, cantidad_personas, precio_total], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, mensaje: 'Reserva creada exitosamente' });
    });
});

app.get('/api/reservas', (req, res) => {
    db.all('SELECT r.*, p.nombre as paquete_nombre FROM reservas r LEFT JOIN paquetes p ON r.paquete_id = p.id ORDER BY r.fecha_creacion DESC', (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// ====================== ESTADÍSTICAS ======================

app.get('/api/estadisticas', authenticateToken, requireAdmin, (req, res) => {
    const stats = {};

    // Total de contactos
    db.get('SELECT COUNT(*) as total FROM contactos', (err, result1) => {
        if (!err) stats.total_contactos = result1.total;

        // Contactos sin leer
        db.get('SELECT COUNT(*) as total FROM contactos WHERE estado = "sin_leer"', (err, result2) => {
            if (!err) stats.contactos_sin_leer = result2.total;

            // Total de reservas
            db.get('SELECT COUNT(*) as total FROM reservas', (err, result3) => {
                if (!err) stats.total_reservas = result3.total;

                // Usuarios distintos con reservas
                db.get('SELECT COUNT(DISTINCT usuario_nombre) as total FROM reservas', (err, result4) => {
                    if (err) return res.status(500).json({ error: err.message });
                    stats.total_usuarios = result4.total;

                    // Paquetes activos
                    db.get('SELECT COUNT(*) as total FROM paquetes WHERE activo = 1', (err, result5) => {
                        if (err) return res.status(500).json({ error: err.message });
                        stats.total_destinos = result5.total;

                        res.json(stats);
                    });
                });
            });
        });
    });
});

// ====================== INICIO DEL SERVIDOR ======================

app.listen(PORT, () => {
    console.log('');
    console.log('╔════════════════════════════════════════════════════╗');
    console.log('║  ✓ ViajaMundo - Servidor Backend Iniciado          ║');
    console.log('╠════════════════════════════════════════════════════╣');
    console.log(`║  Servidor: http://localhost:${PORT.toString().padEnd(35)}║`);
    console.log('║  Modo: Desarrollo                                  ║');
    console.log('║  Base de Datos: SQLite                             ║');
    console.log('╠════════════════════════════════════════════════════╣');
    console.log('║  Endpoints API:                                    ║');
    console.log('║  GET/POST   /api/contactos                         ║');
    console.log('║  GET/POST   /api/destinos                          ║');
    console.log('║  GET/POST   /api/paquetes                          ║');
    console.log('║  POST        /api/chat/mensaje                     ║');
    console.log('║  GET         /api/estadisticas                     ║');
    console.log('╚════════════════════════════════════════════════════╝');
    console.log('');
});

// Cerrar base de datos al terminar
process.on('SIGINT', () => {
    db.close();
    console.log('\n✓ Base de datos cerrada');
    process.exit(0);
});
