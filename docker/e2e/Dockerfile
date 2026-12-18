# Browser image for Storybook, route and Playwright tests.
# Extends the dev image so Node, system libraries and the fontconfig
# fix are the same ones the dev container uses. Chromium is installed
# here, into a path outside the mounted workspace, so a run never
# downloads a browser and the host cache cannot change the result.
ARG DEV_IMAGE=dev-agents-dev:26.15.0
FROM ${DEV_IMAGE}

ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

WORKDIR /opt/browser-install
# asdf resolves Node from .nvmrc in the working directory. This copy is
# only for the browser install; the workspace mount replaces /workspace.
COPY .nvmrc package.json package-lock.json .npmrc ./
RUN npm ci \
    && npx playwright install chromium \
    && rm -rf /opt/browser-install

WORKDIR /workspace
