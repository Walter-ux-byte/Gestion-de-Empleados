import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '../../config/config.service';

@Injectable()
export class MailerService {
  constructor(private readonly configService: ConfigService) {}

  async sendPasswordResetCode(email: string, code: string): Promise<void> {
    const user = this.configService.getOptional('MAIL_USER');
    const pass = this.configService.getOptional('MAIL_PASS');

    if (!user || !pass) {
      throw new Error(
        'MAIL_USER y MAIL_PASS deben estar configurados para enviar correo',
      );
    }

    const port = Number(this.configService.getOptional('MAIL_PORT', '465'));
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('MAIL_PORT debe ser un puerto válido');
    }

    const transporter = nodemailer.createTransport({
      host: this.configService.getOptional('MAIL_HOST', 'smtp.gmail.com'),
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: user,
      to: email,
      subject: 'Código de recuperación de contraseña',
      html: `
        <div style="font-family: Arial, sans-serif; color: #222; max-width: 480px; margin: 0 auto;">
          <h2>Recuperación de contraseña</h2>
          <p>Usa el siguiente código para establecer una nueva contraseña:</p>
          <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px;">${code}</p>
          <p>El código vence en 10 minutos. Si no solicitaste este cambio, ignora este correo.</p>
        </div>
      `,
    });
  }
}
