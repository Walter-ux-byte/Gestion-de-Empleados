import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'dotenv';

@Injectable()
export class ConfigService {
  private readonly envConfig: { [key: string]: string };

  constructor() {
    const env = process.env.NODE_ENV || 'development';

    const candidatePaths = [
      path.resolve(process.cwd(), `.env.${env}`),
      path.resolve(process.cwd(), '.env'),
      path.resolve(__dirname, '../../', `.env.${env}`),
      path.resolve(__dirname, '../../', '.env'),
      path.resolve(__dirname, '../../../', `.env.${env}`),
    ];

    const envFilePath = candidatePaths.find((p) => fs.existsSync(p));

    if (!envFilePath && env !== 'test') {
      throw new Error(`Environment file not found for env: ${env}`);
    }

    this.envConfig = envFilePath ? parse(fs.readFileSync(envFilePath)) : {};
  }

  get(key: string): string {
    let value = this.getOptional(key);

    // Fallbacks para compatibilidad con nombres alternativos de variables de entorno
    if (!value) {
      switch (key) {
        case 'DB_HOST':
          value = this.envConfig['HOST'] || process.env['HOST'];
          break;
        case 'DB_PORT':
          value = this.envConfig['DB_PORT'] || process.env['DB_PORT'] || '5432';
          break;
        case 'DB_USERNAME':
          value = this.envConfig['USERNAME'] || process.env['USERNAME'];
          break;
        case 'DB_PASSWORD':
          value = this.envConfig['PASSWORD'] || process.env['PASSWORD'];
          break;
        case 'DB_DATABASE':
          value = this.envConfig['DATABASE'] || process.env['DATABASE'];
          break;
      }
    }

    if (!value) {
      throw new Error(`Missing required environment variable: ${key}`);
    }

    return value;
  }

  getOptional(key: string, fallback?: string): string | undefined {
    return this.envConfig[key] || process.env[key] || fallback;
  }
}
