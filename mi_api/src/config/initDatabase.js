const { pool } = require('./database');

const initDatabase = async () => {
    const client = await pool.connect();
    
    try {
        console.log('🚀 Inicializando base de datos PostgreSQL...');

        // Tabla usuarios
        await client.query(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                rol VARCHAR(20) DEFAULT 'vendedor' CHECK (rol IN ('admin', 'vendedor')),
                activo BOOLEAN DEFAULT TRUE,
                intentos_fallidos INTEGER DEFAULT 0,
                bloqueado BOOLEAN DEFAULT FALSE,
                token_recuperacion VARCHAR(255) DEFAULT NULL,
                token_expiracion TIMESTAMP DEFAULT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Tabla categorias
        await client.query(`
            CREATE TABLE IF NOT EXISTS categorias (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                descripcion TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Tabla productos
        await client.query(`
            CREATE TABLE IF NOT EXISTS productos (
                id SERIAL PRIMARY KEY,
                codigo VARCHAR(50) NOT NULL UNIQUE,
                nombre VARCHAR(200) NOT NULL,
                descripcion TEXT,
                categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
                precio_compra DECIMAL(10,2) NOT NULL,
                precio_venta DECIMAL(10,2) NOT NULL,
                stock INTEGER NOT NULL DEFAULT 0,
                stock_minimo INTEGER NOT NULL DEFAULT 10,
                unidad_medida VARCHAR(20) DEFAULT 'unidad',
                fecha_vencimiento DATE,
                proveedor VARCHAR(100),
                activo BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Tabla ventas
        await client.query(`
            CREATE TABLE IF NOT EXISTS ventas (
                id SERIAL PRIMARY KEY,
                codigo VARCHAR(20) NOT NULL UNIQUE,
                usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
                cliente_nombre VARCHAR(100),
                cliente_documento VARCHAR(20),
                total DECIMAL(10,2) NOT NULL DEFAULT 0,
                descuento DECIMAL(10,2) DEFAULT 0,
                metodo_pago VARCHAR(20) DEFAULT 'efectivo' CHECK (metodo_pago IN ('efectivo', 'tarjeta', 'transferencia')),
                estado VARCHAR(20) DEFAULT 'completada' CHECK (estado IN ('completada', 'anulada')),
                fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Tabla detalle_ventas
        await client.query(`
            CREATE TABLE IF NOT EXISTS detalle_ventas (
                id SERIAL PRIMARY KEY,
                venta_id INTEGER NOT NULL REFERENCES ventas(id) ON DELETE CASCADE,
                producto_id INTEGER NOT NULL REFERENCES productos(id),
                cantidad INTEGER NOT NULL,
                precio_unitario DECIMAL(10,2) NOT NULL,
                subtotal DECIMAL(10,2) NOT NULL
            )
        `);

        // Tabla movimientos_stock
        await client.query(`
            CREATE TABLE IF NOT EXISTS movimientos_stock (
                id SERIAL PRIMARY KEY,
                producto_id INTEGER NOT NULL REFERENCES productos(id),
                tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('entrada', 'salida', 'ajuste')),
                cantidad INTEGER NOT NULL,
                stock_anterior INTEGER NOT NULL,
                stock_nuevo INTEGER NOT NULL,
                motivo VARCHAR(255),
                usuario_id INTEGER REFERENCES usuarios(id),
                referencia VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Tabla alertas
        await client.query(`
            CREATE TABLE IF NOT EXISTS alertas (
                id SERIAL PRIMARY KEY,
                tipo VARCHAR(50) NOT NULL CHECK (tipo IN ('bajo_stock', 'proximo_vencer', 'stock_agotado')),
                producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
                mensaje TEXT NOT NULL,
                leida BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Tabla permisos_rol
        await client.query(`
            CREATE TABLE IF NOT EXISTS permisos_rol (
                id SERIAL PRIMARY KEY,
                rol VARCHAR(20) NOT NULL CHECK (rol IN ('admin', 'vendedor')),
                modulo VARCHAR(50) NOT NULL,
                accion VARCHAR(50) NOT NULL,
                permitido BOOLEAN DEFAULT TRUE,
                UNIQUE(rol, modulo, accion)
            )
        `);

        // Tabla permisos_usuario
        await client.query(`
            CREATE TABLE IF NOT EXISTS permisos_usuario (
                id SERIAL PRIMARY KEY,
                usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
                modulo VARCHAR(50) NOT NULL,
                accion VARCHAR(50) NOT NULL,
                permitido BOOLEAN DEFAULT TRUE,
                asignado_por INTEGER REFERENCES usuarios(id),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(usuario_id, modulo, accion)
            )
        `);

        // Datos por defecto
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash('admin123', 10);

        await client.query(`
            INSERT INTO usuarios (nombre, email, password, rol, intentos_fallidos, bloqueado) 
            VALUES ('Administrador', 'admin@botica.com', $1, 'admin', 0, FALSE)
            ON CONFLICT (email) DO NOTHING
        `, [hashedPassword]);

        await client.query(`
            INSERT INTO categorias (nombre, descripcion) VALUES 
            ('Medicamentos', 'Medicamentos recetados y de venta libre'),
            ('Suplementos', 'Vitaminas y suplementos nutricionales'),
            ('Cuidado Personal', 'Productos de higiene y cuidado personal'),
            ('Bebés', 'Productos para bebés y niños'),
            ('Equipos Médicos', 'Equipos y accesorios médicos')
            ON CONFLICT DO NOTHING
        `);

        // Permisos globales por rol
        const permisosGlobales = [
            ['vendedor', 'inventario', 'ver', true],
            ['vendedor', 'inventario', 'crear', false],
            ['vendedor', 'inventario', 'editar', false],
            ['vendedor', 'inventario', 'eliminar', false],
            ['vendedor', 'ventas', 'ver', true],
            ['vendedor', 'ventas', 'crear', true],
            ['vendedor', 'ventas', 'anular', false],
            ['vendedor', 'alertas', 'ver', true],
            ['vendedor', 'alertas', 'generar', false],
            ['vendedor', 'alertas', 'marcar_leidas', true],
            ['vendedor', 'alertas', 'eliminar', false],
            ['vendedor', 'categorias', 'ver', true],
            ['vendedor', 'categorias', 'crear', false],
            ['vendedor', 'categorias', 'editar', false],
            ['vendedor', 'categorias', 'eliminar', false],
            ['admin', 'inventario', 'ver', true],
            ['admin', 'inventario', 'crear', true],
            ['admin', 'inventario', 'editar', true],
            ['admin', 'inventario', 'eliminar', true],
            ['admin', 'ventas', 'ver', true],
            ['admin', 'ventas', 'crear', true],
            ['admin', 'ventas', 'anular', true],
            ['admin', 'alertas', 'ver', true],
            ['admin', 'alertas', 'generar', true],
            ['admin', 'alertas', 'marcar_leidas', true],
            ['admin', 'alertas', 'eliminar', true],
            ['admin', 'categorias', 'ver', true],
            ['admin', 'categorias', 'crear', true],
            ['admin', 'categorias', 'editar', true],
            ['admin', 'categorias', 'eliminar', true]
        ];

        for (const p of permisosGlobales) {
            await client.query(`
                INSERT INTO permisos_rol (rol, modulo, accion, permitido) 
                VALUES ($1, $2, $3, $4)
                ON CONFLICT (rol, modulo, accion) DO NOTHING
            `, p);
        }

        console.log('✅ Base de datos inicializada correctamente');
    } catch (error) {
        console.error('❌ Error al inicializar BD:', error);
        throw error;
    } finally {
        client.release();
    }
};

module.exports = { initDatabase };