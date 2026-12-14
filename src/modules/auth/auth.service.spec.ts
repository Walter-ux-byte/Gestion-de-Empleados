import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { MailerService } from './mailer.service';
import { BadRequestException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock-jwt-token'),
  };

  const mockUserRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockMailerService = {
    sendPasswordResetCode: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: MailerService,
          useValue: mockMailerService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('stores and emails a six-digit reset code that expires in ten minutes', async () => {
    const user = {
      email: 'user@example.com',
      resetCode: null,
      resetCodeExpires: null,
    };
    mockUserRepository.findOne.mockResolvedValue(user);
    mockUserRepository.save.mockResolvedValue(user);

    const beforeRequest = Date.now();
    await expect(service.forgotPassword(user.email)).resolves.toEqual({
      message: 'Código de verificación enviado al correo',
    });

    expect(user.resetCode).toMatch(/^\d{6}$/);
    expect(user.resetCodeExpires?.getTime()).toBeGreaterThanOrEqual(
      beforeRequest + 10 * 60 * 1000,
    );
    expect(user.resetCodeExpires?.getTime()).toBeLessThanOrEqual(
      Date.now() + 10 * 60 * 1000,
    );
    expect(mockUserRepository.save).toHaveBeenCalledWith(user);
    expect(mockMailerService.sendPasswordResetCode).toHaveBeenCalledWith(
      user.email,
      user.resetCode,
    );
  });

  it('updates the password and clears a valid reset code', async () => {
    const user = {
      email: 'user@example.com',
      password: 'old-hash',
      resetCode: '012345',
      resetCodeExpires: new Date(Date.now() + 60_000),
    };
    mockUserRepository.findOne.mockResolvedValue(user);
    mockUserRepository.save.mockResolvedValue(user);

    await expect(
      service.resetPassword({
        email: user.email,
        code: '012345',
        newPassword: 'new-password',
      }),
    ).resolves.toEqual({ message: 'Contraseña actualizada correctamente' });

    expect(await bcrypt.compare('new-password', user.password)).toBe(true);
    expect(user.resetCode).toBeNull();
    expect(user.resetCodeExpires).toBeNull();
    expect(mockUserRepository.save).toHaveBeenCalledWith(user);
  });

  it('rejects an expired reset code', async () => {
    mockUserRepository.findOne.mockResolvedValue({
      email: 'user@example.com',
      resetCode: '012345',
      resetCodeExpires: new Date(Date.now() - 1),
    });

    await expect(
      service.resetPassword({
        email: 'user@example.com',
        code: '012345',
        newPassword: 'new-password',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
