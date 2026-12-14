import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'node:crypto';
import { User } from '../users/entities/user.entity';
import { LoginAuthDto } from './dto/login-auth.dto';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { MailerService } from './mailer.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly mailerService: MailerService,
  ) {}

  /**
   * Registro de nuevo usuario
   */
  async register(objUser: RegisterAuthDto | CreateUserDto) {
    const { name, email, password } = objUser;

    // 1. Verificar si el correo ya existe en la base de datos
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('El correo ya se encuentra registrado');
    }

    // 2. Encriptar contraseña con bcrypt.hash(password, 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Guardar el nuevo usuario en la base de datos
    const newUser = this.userRepository.create({
      name,
      email,
      password: hashedPassword,
    });
    const savedUser = await this.userRepository.save(newUser);

    // 4. Retornar el usuario creado sin exponer la contraseña
    const { password: _, ...userWithoutPassword } = savedUser;

    return {
      message: 'Usuario registrado exitosamente',
      user: userWithoutPassword,
      ...userWithoutPassword,
    };
  }

  /**
   * Alias de registro para compatibilidad previa
   */
  async funRegister(objUser: RegisterAuthDto | CreateUserDto) {
    return this.register(objUser);
  }

  /**
   * Inicio de sesión de usuario
   */
  async login(credenciales: LoginAuthDto) {
    const { email, password } = credenciales;

    // 1. Validar que el usuario exista
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // 2. Comparar contraseña con bcrypt.compare
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Contraseña incorrecta');
    }

    // 3. Crear payload y generar token JWT
    const payload = {
      id: user.id,
      email: user.email,
    };

    const token = this.jwtService.sign(payload);

    // 4. Devolver objeto con el token JWT y datos básicos del usuario (sin exponer password)
    return {
      token,
      access_token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }

  async forgotPassword(email: string) {
    const user = await this.userRepository.findOne({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('El correo no está registrado');
    }

    const resetCode = randomInt(0, 1_000_000).toString().padStart(6, '0');
    user.resetCode = resetCode;
    user.resetCodeExpires = new Date(Date.now() + 10 * 60 * 1000);

    await this.userRepository.save(user);

    if (process.env.NODE_ENV === 'development') {
      console.log(`Código de recuperación para ${user.email}: ${resetCode}`);
    }

    await this.mailerService.sendPasswordResetCode(user.email, resetCode);

    return { message: 'Código de verificación enviado al correo' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const user = await this.userRepository.findOne({
      where: { email: dto.email },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (
      user.resetCode !== dto.code ||
      !user.resetCodeExpires ||
      user.resetCodeExpires <= new Date()
    ) {
      throw new BadRequestException('Código inválido o expirado');
    }

    user.password = await bcrypt.hash(dto.newPassword, 10);
    user.resetCode = null;
    user.resetCodeExpires = null;
    await this.userRepository.save(user);

    return {
      message: 'Contraseña actualizada correctamente',
    };
  }
}
