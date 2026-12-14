import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateCargoDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre del cargo es obligatorio' })
  nombreCargo!: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'El salario base debe ser un número' })
  @Min(0, { message: 'El salario base no puede ser negativo' })
  salarioBase!: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  departamentoId?: number;
}
