import { UserManager } from "../DAO/UserManager.js";
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import { generateHash } from '../utils/hash.js';
import 'dotenv/config';

class UserService {
    constructor(dao) {
        this.dao = new dao();
    }

    async createUser(userData) {
        return await this.dao.create(userData);
    }

    async getUsers(filter = {}) {
        return await this.dao.get(filter);
    }

    async getUserByID(uid) {
        return await this.dao.get({ _id: uid });
    }

    async getUserByEMail(email) {
        return await this.dao.get({ email });
    }

    async updateUser(userId, updateData) {
        return await this.dao.update(userId, updateData);
    }

    async deleteUser(userId) {
        return await this.dao.delete(userId);
    }

    async generatePasswordResetToken(uid) {
        try {
            const resetToken = crypto.randomBytes(32).toString('hex');
            const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

            await this.dao.update(uid, {
                resetToken: resetTokenHash,
                resetTokenExpires: new Date(Date.now() + 3600000)
            });

            const users = await this.dao.get({ _id: uid });
            if (!users || users.length === 0) throw new Error('Usuario no encontrado');

            const userEmail = users[0].email;

            const resetUrl = `${process.env.FRONT_END_URL}/reset-password.html?token=${resetToken}`;

            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS
                },
                tls: {
                    rejectUnauthorized: false
                }
            });

            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: userEmail,
                subject: 'Restablecer tu Contraseña',
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #333;">Solicitud de Restablecimiento de Contraseña</h2>
                        <p>Hola,</p>
                        <p>Recibimos una solicitud para restablecer tu contraseña. Haz clic en el botón de abajo para continuar:</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${resetUrl}" style="background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                                Restablecer Contraseña
                            </a>
                        </div>
                        <p>O copia este enlace en tu navegador:</p>
                        <p style="word-break: break-all; color: #666;">${resetUrl}</p>
                        <p style="color: #999; font-size: 12px;">Este enlace expira en 1 hora.</p>
                        <p style="color: #999; font-size: 12px;">Si no solicitaste esto, ignora este correo.</p>
                    </div>
                `
            };

            await transporter.sendMail(mailOptions);
            return resetToken;
        } catch (error) {
            throw new Error(`Error al generar token de reset: ${error.message}`);
        }
    }

    async resetPassword(token, newPassword) {
        try {
            const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

            const users = await this.dao.findUserByResetToken(tokenHash);
            if (!users || users.length === 0) throw new Error('Token inválido o expirado');

            const user = users[0];
            if (new Date(user.resetTokenExpires) < new Date()) {
                throw new Error('El token ha expirado');
            }

            const hashedPassword = generateHash(newPassword);
            await this.dao.update(user._id, {
                password: hashedPassword,
                resetToken: null,
                resetTokenExpires: null
            });
        } catch (error) {
            throw new Error(`Error al resetear contraseña: ${error.message}`);
        }
    }
}

export const userService = new UserService(UserManager);