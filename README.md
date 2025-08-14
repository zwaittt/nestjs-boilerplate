# Web Business API Server

## Getting Started

MySQL、MQ and redis provided with docker-compose, start them if develop locally.
```bash
docker compose up -d
```

then
```bash
# install dependencies
pnpm i

# start dev server
pnpm dev
```

## Principles

- Use `PixLogger` from `@pixocial/nestjs-shared` for logging.
- Use `AxiosModule` from `@pixocial/nestjs-shared` for backing services calls.
- Check `.cursor/rules` for more details.
