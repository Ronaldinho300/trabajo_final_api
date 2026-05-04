require('dotenv').config();
const { testConnection } = require('./config/database');
const initDatabase = require('./config/initDatabase');

const setup = async () => {
    console.log('🔧 Configurando sistema de Botica...\n');
    
    // 1. Probar conexión
    await testConnection();
    
    // 2. Crear tablas
    await initDatabase();
    
    console.log('\n✨ Sistema listo para usar');
    process.exit(0);
};

setup().catch(error => {
    console.error('💥 Error en la configuración:', error);
    process.exit(1);
});