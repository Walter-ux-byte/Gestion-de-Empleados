import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateDepartamentoDto } from './dto/create-departamento.dto';
import { UpdateDepartamentoDto } from './dto/update-departamento.dto';
import { Repository } from 'typeorm';
import { Departamento } from './entities/departamento.entity';

@Injectable()
export class DepartamentoService {
  constructor(
    @Inject('DEPARTAMENTO_REPOSITORY')
    private readonly departamentoRepository: Repository<Departamento>
  ) {}

  async create(createDepartamentoDto: CreateDepartamentoDto): Promise<Departamento> {
    const nombreDepartamento = createDepartamentoDto.nombreDepartamento.trim();
    const existing = await this.departamentoRepository.findOne({ where: { nombreDepartamento } });
    if (existing) {
      throw new ConflictException(`El departamento "${nombreDepartamento}" ya existe`);
    }

    const departamento = this.departamentoRepository.create({
      nombreDepartamento,
      ubicacion: createDepartamentoDto.ubicacion?.trim() || undefined,
    });
    return await this.departamentoRepository.save(departamento);
  }

  async findAll(): Promise<Departamento[]> {
    return await this.departamentoRepository.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Departamento> {
    const departamento = await this.departamentoRepository.findOne({ where: { id } });
    if (!departamento) {
      throw new NotFoundException(`Departamento con ID ${id} no encontrado`);
    }
    return departamento;
  }

  async update(id: number, updateDepartamentoDto: UpdateDepartamentoDto): Promise<Departamento> {
    const departamento = await this.findOne(id);
    if (updateDepartamentoDto.nombreDepartamento !== undefined) {
      departamento.nombreDepartamento = updateDepartamentoDto.nombreDepartamento.trim();
    }
    if (updateDepartamentoDto.ubicacion !== undefined) {
      departamento.ubicacion = updateDepartamentoDto.ubicacion.trim();
    }
    return await this.departamentoRepository.save(departamento);
  }

  async remove(id: number): Promise<{ message: string }> {
    const departamento = await this.findOne(id);
    await this.departamentoRepository.remove(departamento);
    return { message: `Departamento con ID ${id} eliminado correctamente` };
  }
}
