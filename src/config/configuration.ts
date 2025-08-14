import { ConfigType } from '@nestjs/config';

export function genConfigurations() {
  const env = process.env as Record<string, string>;
  const config = {
    port: parseInt(env.PORT),
    baseUrl: env.BASE_URL,
    runningEnv: env.RUNNING_ENV as 'development' | 'test' | 'production',
    auth: {
      jwtSecret: env.JWT_SECRET,
      jwtIssuer: env.JWT_ISSUER,
    },
    cookies: {
      domain: env.COOKIES_DOMAIN,
      tokenKey: env.COOKIES_TOKEN_KEY,
    },
    jwt: {
      secret: env.JWT_SECRET,
      issuer: env.JWT_ISSUER,
    },
    mq: {
      url: env.MQ_URL,
    },
    mail: {
      apiKey: 'xxx',
      from: 'webapi@example.com',
    },
    redis: {
      host: env.REDIS_HOST,
      port: parseInt(env.REDIS_PORT),
      password: env.REDIS_PWD,
      prefix: env.REDIS_PREFIX,
    },
    feishu: {
      bot: 'xxx',
    },
  };
  // Don't use logger
  // eslint-disable-next-line no-console
  console.log(JSON.stringify({
    message: 'Server loading configuration.',
    data: config,
  }));

  return config;
}

export type GlobalConfig = Required<ConfigType<typeof genConfigurations>>;
