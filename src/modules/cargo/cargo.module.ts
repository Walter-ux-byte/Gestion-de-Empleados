import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CargoService } from './cargo.service';
import { CargoController } from './cargo.controller';
import { Cargo } from './entities/cargo.entity';
import { Departamento } from '../departamento/entities/departamento.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cargo, Departamento])],
  controllers: [CargoController],
  providers: [CargoService],
})
export class CargoModule {}
