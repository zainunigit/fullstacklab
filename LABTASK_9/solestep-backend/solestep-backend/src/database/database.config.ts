import 'dotenv/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSourceOptions } from 'typeorm';

const entities = [__dirname + '/../**/*.entity{.ts,.js}'];
const migrations = [__dirname + '/migrations/*{.ts,.js}'];

export const databaseOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'solestep_db',
  entities,
  migrations,
  synchronize: false,
  logging: process.env.DB_LOGGING === 'true',
};

export const typeOrmModuleOptions: TypeOrmModuleOptions = {
  ...databaseOptions,
  autoLoadEntities: false,
};