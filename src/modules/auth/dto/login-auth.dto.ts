import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MinLength, MaxLength } from 'class-validator';
import { User } from './interfaces/user.interface';

export class LoginAuthDto implements User {
  @ApiProperty({
    description: 'Correo electrónico del usuario',
    example: 'usuario@example.com',
  })
  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  @IsNotEmpty({ message: 'El correo electrónico es requerido' })
  email!: string;

  @ApiProperty({
    description: 'Contraseña del usuario',
    example: '123456',
    minLength: 6,
    maxLength: 25,
  })
  @MinLength(6, { message: 'La contraseña debe tener como mínimo 6 caracteres' })
  @MaxLength(25, { message: 'La contraseña debe tener como máximo 25 caracteres' })
  @IsNotEmpty({ message: 'La contraseña es requerida' })
  password!: string;
}
