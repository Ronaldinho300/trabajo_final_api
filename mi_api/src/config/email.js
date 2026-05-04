const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const enviarCorreoRecuperacion = async (email, nombre, token) => {
    const enlace = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/desbloquear?token=${token}`;
    
    const mailOptions = {
        from: `"Botica Nova Salud" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: '🔒 Recuperación de cuenta - Cuenta bloqueada',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #2563eb;">Botica Nova Salud</h2>
                <p>Hola <strong>${nombre}</strong>,</p>
                <p>Tu cuenta ha sido bloqueada por exceder los <strong>3 intentos fallidos</strong> de inicio de sesión.</p>
                <p>Para desbloquear tu cuenta, haz clic en el siguiente enlace o copia el token de recuperación:</p>
                
                <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <p style="margin: 0; font-size: 14px; color: #374151;"><strong>Token de recuperación:</strong></p>
                    <code style="font-size: 18px; color: #dc2626; letter-spacing: 2px;">${token}</code>
                </div>
                
                <a href="${enlace}" 
                   style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; 
                          text-decoration: none; border-radius: 6px; margin: 10px 0;">
                    Desbloquear cuenta
                </a>
                
                <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">
                    Este token expira en 1 hora. Si no solicitaste esto, ignora este correo.
                </p>
            </div>
        `
    };

    await transporter.sendMail(mailOptions);
    console.log(`📧 Correo de recuperación enviado a ${email}`);
};

module.exports = { enviarCorreoRecuperacion };