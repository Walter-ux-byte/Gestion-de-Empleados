import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Role } from './entities/role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    const nombre = createRoleDto.nombre.trim();
    const existing = await this.roleRepository.findOne({ where: { nombre } });
    if (existing) {
      throw new ConflictException(`El rol "${nombre}" ya existe`);
    }

    const role = this.roleRepository.create({
      nombre,
      detalle: createRoleDto.detalle?.trim() || undefined,
    });
    return await this.roleRepository.save(role);
  }

  async findAll(): Promise<Role[]> {
    return await this.roleRepository.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Role> {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) {
      throw new NotFoundException(`Rol con ID ${id} no encontrado`);
    }
    return role;
  }

  async update(id: number, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);
    if (updateRoleDto.nombre !== undefined) {
      role.nombre = updateRoleDto.nombre.trim();
    }
    if (updateRoleDto.detalle !== undefined) {
      role.detalle = updateRoleDto.detalle.trim();
    }
    return await this.roleRepository.save(role);
  }

  async remove(id: number): Promise<{ message: string }> {
    const role = await this.findOne(id);
    await this.roleRepository.remove(role);
    return { message: `Rol con ID ${id} eliminado correctamente` };
  }
}
