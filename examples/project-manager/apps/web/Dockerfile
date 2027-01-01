# syntax=docker/dockerfile:1
FROM node:26-slim AS base
ENV TURBO_TELEMETRY_DISABLED=1

FROM base AS prune
WORKDIR /repo
COPY . .
RUN npx --yes "turbo@$(node -p 'require("./package.json").devDependencies.turbo.replace(/^[^0-9]+/, "")')" prune @project-manager/web --docker

FROM base AS build
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}
ARG VITE_STORAGE_URL
ENV VITE_STORAGE_URL=${VITE_STORAGE_URL}
WORKDIR /repo
COPY --from=prune /repo/out/json/ .
RUN npm install --global "$(node -p 'require("./package.json").packageManager')"
RUN pnpm install --frozen-lockfile
COPY --from=prune /repo/out/full/ .
RUN pnpm --filter @project-manager/web... build

FROM nginx:1.27-alpine AS runtime
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
