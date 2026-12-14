import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({
    description: 'Correo electrónico asociado a la cuenta',
    example: 'usuario@example.com',
  })
  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  email!: string;

  @ApiProperty({
    description: 'Código de verificación de 6 dígitos recibido por correo',
    example: '012345',
    minLength: 6,
    maxLength: 6,
  })
  @IsString()
  @Length(6, 6, { message: 'El código debe tener exactamente 6 caracteres' })
  code!: string;

  @ApiProperty({
    description: 'Nueva contraseña (mínimo 6 caracteres)',
    example: 'NuevaClave123',
    minLength: 6,
  })
  @IsString()
  @MinLength(6, {
    message: 'La contraseña debe tener como mínimo 6 caracteres',
  })
  newPassword!: string;
}
