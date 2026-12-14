import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCargoDto } from './dto/create-cargo.dto';
import { UpdateCargoDto } from './dto/update-cargo.dto';
import { Cargo } from './entities/cargo.entity';
import { Departamento } from '../departamento/entities/departamento.entity';

@Injectable()
export class CargoService {
  constructor(
    @InjectRepository(Cargo)
    private readonly cargoRepository: Repository<Cargo>,
    @InjectRepository(Departamento)
    private readonly departamentoRepository: Repository<Departamento>,
  ) {}

  async create(createCargoDto: CreateCargoDto): Promise<Cargo> {
    let departamento: Departamento | undefined;
    if (createCargoDto.departamentoId) {
      const found = await this.departamentoRepository.findOne({
        where: { id: createCargoDto.departamentoId },
      });
      if (!found) {
        throw new NotFoundException(`Departamento con ID ${createCargoDto.departamentoId} no encontrado`);
      }
      departamento = found;
    }

    const cargo = this.cargoRepository.create({
      nombreCargo: createCargoDto.nombreCargo.trim(),
      salarioBase: createCargoDto.salarioBase,
      departamento,
    });
    return await this.cargoRepository.save(cargo);
  }

  async findAll(): Promise<Cargo[]> {
    return await this.cargoRepository.find({
      relations: { departamento: true },
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Cargo> {
    const cargo = await this.cargoRepository.findOne({
      where: { id },
      relations: { departamento: true },
    });
    if (!cargo) {
      throw new NotFoundException(`Cargo con ID ${id} no encontrado`);
    }
    return cargo;
  }

  async update(id: number, updateCargoDto: UpdateCargoDto): Promise<Cargo> {
    const cargo = await this.findOne(id);
    if (updateCargoDto.nombreCargo !== undefined) {
      cargo.nombreCargo = updateCargoDto.nombreCargo.trim();
    }
    if (updateCargoDto.salarioBase !== undefined) {
      cargo.salarioBase = updateCargoDto.salarioBase;
    }
    if (updateCargoDto.departamentoId !== undefined) {
      if (updateCargoDto.departamentoId) {
        const found = await this.departamentoRepository.findOne({
          where: { id: updateCargoDto.departamentoId },
        });
        if (!found) {
          throw new NotFoundException(`Departamento con ID ${updateCargoDto.departamentoId} no encontrado`);
        }
        cargo.departamento = found;
      } else {
        cargo.departamento = null as any;
      }
    }
    return await this.cargoRepository.save(cargo);
  }

  async remove(id: number): Promise<{ message: string }> {
    const cargo = await this.findOne(id);
    await this.cargoRepository.remove(cargo);
    return { message: `Cargo con ID ${id} eliminado correctamente` };
  }
}
