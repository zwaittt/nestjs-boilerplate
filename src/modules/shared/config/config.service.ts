import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GlobalConfig } from '@/config/configuration';

/**
 * For using config outside a module
 */

@Injectable()
export class AppConfig {
  static service: ConfigService<GlobalConfig, true>;

  constructor(service: ConfigService<GlobalConfig, true>) {
    AppConfig.service = service;
  }

  static get<T extends keyof GlobalConfig>(key: T) {
    return AppConfig.service.get(key, { infer: true });
  }
}
