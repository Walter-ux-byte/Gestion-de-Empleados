import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDepartamentoDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre del departamento es obligatorio' })
  nombreDepartamento!: string;

  @IsOptional()
  @IsString()
  ubicacion?: string;
}
