FROM node:26-alpine

WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4566

# package-lock.json is optional: the repo doesn't commit lock files under examples/.
COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY src ./src
COPY resources.json ./

USER node
EXPOSE 4566
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s CMD wget -qO- http://127.0.0.1:4566/_mock/health || exit 1

# Node runs the TypeScript directly (type stripping); there's no build step.
CMD ["node", "src/server.ts"]
