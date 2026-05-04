require('dotenv').config();
const app = require('./src/app');
const { initDatabase } = require('./src/config/initDatabase');
const { testConnection } = require('./src/config/database');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        // 1. Probar conexión
        await testConnection();
        
        // 2. Crear tablas
        await initDatabase();
        
        // 3. Iniciar servidor
        app.listen(PORT, () => {
            console.log(`\n🚀 Servidor corriendo en http://localhost:${PORT}`);
            console.log(`\n📋 Endpoints de Autenticación (con lógica de intentos):`);
            console.log(`   POST http://localhost:${PORT}/api/auth/login          → Login (3 intentos max)`);
            console.log(`   POST http://localhost:${PORT}/api/auth/recuperar      → Solicitar token de recuperación`);
            console.log(`   POST http://localhost:${PORT}/api/auth/desbloquear    → Desbloquear con token`);
            console.log(`   POST http://localhost:${PORT}/api/auth/estado         → Verificar estado de cuenta`);
            console.log(`\n🔐 Endpoints de Permisos (solo Admin):`);
            console.log(`   GET  http://localhost:${PORT}/api/permisos/globales?rol=vendedor`);
            console.log(`   PUT  http://localhost:${PORT}/api/permisos/globales     → Cambiar permiso global`);
            console.log(`   GET  http://localhost:${PORT}/api/permisos/vendedores`);
            console.log(`   GET  http://localhost:${PORT}/api/permisos/usuario/2`);
            console.log(`   POST http://localhost:${PORT}/api/permisos/usuario     → Asignar permiso individual`);
            console.log(`   DELETE http://localhost:${PORT}/api/permisos/usuario   → Eliminar permiso individual`);
            console.log(`   POST http://localhost:${PORT}/api/permisos/usuario/reset`);
            console.log(`\n📦 Otros Endpoints:`);
            console.log(`   GET  http://localhost:${PORT}/api/productos`);
            console.log(`   POST http://localhost:${PORT}/api/ventas`);
            console.log(`   GET  http://localhost:${PORT}/api/alertas`);
        });
    } catch (error) {
        console.error('❌ Error al iniciar servidor:', error);
        process.exit(1);
    }
};

startServer();