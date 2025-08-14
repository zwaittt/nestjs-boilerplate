FROM node:18-alpine
WORKDIR /app
COPY . /app
ARG APP_ENV
ENV APP_ENV $APP_ENV
ENV CI true
RUN corepack enable
RUN NODE_ENV=ci pnpm i --frozen-lockfile
RUN pnpm build
EXPOSE 8082

CMD pnpm "start:${APP_ENV}"
