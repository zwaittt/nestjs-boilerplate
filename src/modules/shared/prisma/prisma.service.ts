import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { ModelConfig, createSoftDeleteExtension } from 'prisma-extension-soft-delete';
import { PixLogger } from '@pixocial/nestjs-shared';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    super({
      omit: {
        user: {
          deletedAt: true,
        },
      },
    });
  }

  async onModuleInit() {
    const defaultConfig: ModelConfig = {
      field: 'deletedAt',
      createValue: (deleted) => {
        if (deleted) return new Date();
        return null;
      },
    };
    this.$extends(
      createSoftDeleteExtension({
        models: {
          User: true,
        },
        defaultConfig,
      }),
    );

    await this.$connect()
      .catch((error) => {
        PixLogger.error({ message: 'DB connection failed', error });
      });
  }
}
