# syntax=docker/dockerfile:1
FROM node:26-slim AS base
ENV TURBO_TELEMETRY_DISABLED=1

FROM base AS prune
WORKDIR /repo
COPY . .
RUN npx --yes "turbo@$(node -p 'require("./package.json").devDependencies.turbo.replace(/^[^0-9]+/, "")')" prune @project-manager/api --docker

FROM base AS build
WORKDIR /repo
COPY --from=prune /repo/out/json/ .
RUN npm install --global "$(node -p 'require("./package.json").packageManager')"
RUN pnpm install --frozen-lockfile
COPY --from=prune /repo/out/full/ .
RUN pnpm --filter @project-manager/api... build
RUN pnpm --filter @project-manager/api deploy --prod --legacy /bundle

FROM base AS runtime
ENV NODE_ENV=production
ENV TZ=UTC
WORKDIR /app

COPY --from=build /bundle/node_modules ./node_modules
COPY --from=build /bundle/package.json ./package.json
COPY --from=build /repo/apps/api/dist ./dist
COPY --from=build /repo/apps/api/drizzle ./drizzle
RUN mkdir -p /app/.storage && chown node:node /app/.storage

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT ?? 3000}/health`).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]

CMD ["node", "dist/main.js"]
