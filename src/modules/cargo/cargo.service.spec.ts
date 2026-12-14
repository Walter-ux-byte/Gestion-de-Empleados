import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CargoService } from './cargo.service';
import { Cargo } from './entities/cargo.entity';
import { Departamento } from '../departamento/entities/departamento.entity';

describe('CargoService', () => {
  let service: CargoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CargoService,
        { provide: getRepositoryToken(Cargo), useValue: {} },
        { provide: getRepositoryToken(Departamento), useValue: {} },
      ],
    }).compile();

    service = module.get<CargoService>(CargoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
