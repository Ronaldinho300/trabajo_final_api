const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const userModel = require('../models/userModel');
const permisoModel = require('../models/permisoModel');
const { enviarCorreoRecuperacion } = require('../config/email');

const MAX_INTENTOS = 3;

const generarTokenRecuperacion = () => {
    return crypto.randomBytes(32).toString('hex');
};

const authController = {
    login: async (req, res) => {
        try {
            const { email, password } = req.body;

            const user = await userModel.findByEmail(email);
            if (!user) {
                return res.status(401).json({ 
                    message: 'Credenciales inválidas',
                    intentos_restantes: MAX_INTENTOS
                });
            }

            if (!user.activo) {
                return res.status(401).json({ message: 'Usuario desactivado' });
            }

            // ===== LÓGICA DE NEGOCIO: BLOQUEO POR INTENTOS =====
            if (user.bloqueado) {
                return res.status(403).json({
                    message: 'Cuenta bloqueada por seguridad. Revisa tu correo para recuperar el acceso o solicita un nuevo token de recuperación.',
                    bloqueado: true
                });
            }

            const isValidPassword = await bcrypt.compare(password, user.password);
            
            if (!isValidPassword) {
                // Incrementar contador de intentos fallidos
                await userModel.incrementarIntentos(email);
                
                // Obtener usuario actualizado para verificar intentos
                const userActualizado = await userModel.findByEmail(email);
                const intentosRestantes = Math.max(0, MAX_INTENTOS - userActualizado.intentos_fallidos);

                // Si alcanzó el límite de intentos
                if (userActualizado.intentos_fallidos >= MAX_INTENTOS) {
                    // Bloquear cuenta
                    await userModel.bloquearCuenta(email);
                    
                    // Generar token de recuperación (válido por 1 hora)
                    const tokenRecuperacion = generarTokenRecuperacion();
                    const expiracion = new Date(Date.now() + 60 * 60 * 1000); // 1 hora
                    await userModel.guardarTokenRecuperacion(email, tokenRecuperacion, expiracion);
                    
                    // Enviar correo de recuperación
                    try {
                        await enviarCorreoRecuperacion(email, user.nombre, tokenRecuperacion);
                    } catch (emailError) {
                        console.error('Error enviando correo:', emailError);
                        // No fallamos el login por un error de correo, pero lo logueamos
                    }

                    return res.status(403).json({
                        message: 'Cuenta bloqueada por exceder los 3 intentos fallidos. Se ha enviado un token de recuperación a tu correo electrónico.',
                        bloqueado: true,
                        email_enviado: true
                    });
                }

                return res.status(401).json({
                    message: 'Credenciales inválidas',
                    intentos_fallidos: userActualizado.intentos_fallidos,
                    intentos_restantes: intentosRestantes,
                    advertencia: intentosRestantes === 1 ? 'Último intento antes del bloqueo' : null
                });
            }

            // Login exitoso: reiniciar contador de intentos
            await userModel.desbloquearCuenta(email);

            const token = jwt.sign(
                { id: user.id, email: user.email, rol: user.rol },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
            );

            // ===== CARGAR PERMISOS DEL USUARIO =====
            const permisos = await permisoModel.getPermisosCompletosUsuario(user.id, user.rol);

            res.json({
                message: 'Login exitoso',
                token,
                user: {
                    id: user.id,
                    nombre: user.nombre,
                    email: user.email,
                    rol: user.rol
                },
                permisos
            });
        } catch (error) {
            console.error('Error en login:', error);
            res.status(500).json({ message: 'Error en el servidor' });
        }
    },

    // Solicitar token de recuperación (cuenta bloqueada o usuario lo solicita)
    solicitarRecuperacion: async (req, res) => {
        try {
            const { email } = req.body;

            const user = await userModel.findByEmail(email);
            if (!user) {
                return res.status(404).json({ message: 'Usuario no encontrado' });
            }

            // Generar nuevo token
            const tokenRecuperacion = generarTokenRecuperacion();
            const expiracion = new Date(Date.now() + 60 * 60 * 1000); // 1 hora
            
            await userModel.guardarTokenRecuperacion(email, tokenRecuperacion, expiracion);

            // Enviar correo
            await enviarCorreoRecuperacion(email, user.nombre, tokenRecuperacion);

            res.json({
                message: 'Se ha enviado un token de recuperación a tu correo electrónico.',
                email: email
            });
        } catch (error) {
            console.error('Error en solicitarRecuperacion:', error);
            res.status(500).json({ message: 'Error al enviar correo de recuperación' });
        }
    },

    // Desbloquear cuenta con token
    desbloquearCuenta: async (req, res) => {
        try {
            const { token } = req.body;

            if (!token) {
                return res.status(400).json({ message: 'Token requerido' });
            }

            // Verificar que el token sea válido y no haya expirado
            const user = await userModel.findByToken(token);
            if (!user) {
                return res.status(400).json({ 
                    message: 'Token inválido o expirado. Solicita uno nuevo.',
                    valido: false
                });
            }

            // Desbloquear cuenta y reiniciar contador a 0
            const desbloqueado = await userModel.desbloquearPorToken(token);
            
            if (desbloqueado) {
                res.json({
                    message: 'Cuenta desbloqueada exitosamente. Ya puedes iniciar sesión. El contador de intentos se ha reiniciado a 0.',
                    desbloqueado: true,
                    email: user.email
                });
            } else {
                res.status(400).json({ message: 'No se pudo desbloquear la cuenta' });
            }
        } catch (error) {
            console.error('Error en desbloquearCuenta:', error);
            res.status(500).json({ message: 'Error al desbloquear cuenta' });
        }
    },

    // Verificar estado de cuenta (si está bloqueada o no)
    verificarEstado: async (req, res) => {
        try {
            const { email } = req.body;
            const user = await userModel.findByEmail(email);
            
            if (!user) {
                return res.status(404).json({ message: 'Usuario no encontrado' });
            }

            res.json({
                email: user.email,
                bloqueado: user.bloqueado === 1,
                intentos_fallidos: user.intentos_fallidos,
                activo: user.activo === 1
            });
        } catch (error) {
            res.status(500).json({ message: 'Error al verificar estado' });
        }
    },

    register: async (req, res) => {
        try {
            const { nombre, email, password, rol } = req.body;

            const existingUser = await userModel.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({ message: 'El email ya está registrado' });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            const userId = await userModel.create({
                nombre,
                email,
                password: hashedPassword,
                rol: rol || 'vendedor'
            });

            res.status(201).json({
                message: 'Usuario creado exitosamente',
                userId
            });
        } catch (error) {
            console.error('Error en registro:', error);
            res.status(500).json({ message: 'Error en el servidor' });
        }
    },

    me: async (req, res) => {
        try {
            const user = await userModel.getUserWithPermisos(req.user.id);
            res.json({ user });
        } catch (error) {
            res.status(500).json({ message: 'Error en el servidor' });
        }
    },

    getAllUsers: async (req, res) => {
        try {
            const users = await userModel.getAll();
            res.json(users);
        } catch (error) {
            res.status(500).json({ message: 'Error en el servidor' });
        }
    }
};

module.exports = authController;