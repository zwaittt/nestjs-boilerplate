import { Injectable } from '@nestjs/common';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { HealthCheckError, HealthCheckService, HealthIndicatorResult } from '@nestjs/terminus';
import { PrismaService } from '../shared/prisma/prisma.service';
import { RedisService } from '../shared/redis/redis.service';

@Injectable()
export class HealthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly redisService: RedisService,
    private readonly amqpService: AmqpConnection,
    private readonly healthCheckService: HealthCheckService,
  ) {}

  private async runCheck(key: string, fn: () => Promise<boolean | { [key: string]: any }>): Promise<HealthIndicatorResult> {
    try {
      const isHealthy = await fn();
      if (!isHealthy) {
        throw new Error(`${key} connection is not healthy`);
      }
      return {
        [key]: {
          status: 'up',
        },
      };
    } catch (error) {
      const errMsg = (error as Error).message;
      throw new HealthCheckError(errMsg, {
        [key]: {
          status: 'down',
          message: errMsg,
        },
      });
    }
  }

  public checkReadiness() {
    return this.healthCheckService.check([
      async () => this.runCheck('db', async () => !!(await this.prismaService.$queryRaw`SELECT 1;`)),
      async () => this.runCheck('redis', async () => (await this.redisService.ping()) === 'PONG'),
      async () => this.runCheck('mq', async () => this.amqpService.connected),
    ]);
  }

  public checkLiveness() {
    return this.healthCheckService.check([
      async () => this.runCheck('mem', async () => process.memoryUsage()),
    ]);
  }
}
