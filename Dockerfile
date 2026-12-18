FROM node:26.15.0-bookworm-slim@sha256:4a5807762790d6e489c993634938788d597859e636be4c5219f4f3690119ba2f AS node

WORKDIR /workspace

# The optional hosting CLI has neither application code nor test dependencies.
FROM node AS hosting
ENV VERCEL_TELEMETRY_DISABLED=1
COPY docker/vercel/package*.json .npmrc ./
RUN npm ci --ignore-scripts \
    && ln -s "$PWD/node_modules/@vercel/vc-native-linux-$(node -p process.arch)/bin/vercel" /usr/local/bin/vercel \
    && vercel --version
ENTRYPOINT ["vercel"]

FROM node AS workspace
ENV NEXT_TELEMETRY_DISABLED=1 STORYBOOK_DISABLE_TELEMETRY=1 \
    PLAYWRIGHT_BROWSERS_PATH=/opt/browsers

COPY package.json package-lock.json .npmrc .nvmrc ./
RUN test "$(node -v)" = "v$(cat .nvmrc)" && npm ci
RUN ./node_modules/.bin/playwright install --with-deps chromium \
    && rm -rf /var/lib/apt/lists/*
COPY docker/fonts.conf /etc/fonts/conf.d/99-cooking.conf
RUN fc-cache -f && test "$(fc-match -f '%{family}' system-ui)" = "Liberation Sans"

COPY . .
CMD ["npm","run","dev"]
