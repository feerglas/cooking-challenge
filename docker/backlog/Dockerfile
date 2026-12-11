# Backlog.md CLI and web UI.
# This image deliberately contains no git, so nothing run in this container can commit or push.
FROM node:22-bookworm-slim

ARG BACKLOG_VERSION=1.57.4

# `backlog --version` makes the build fail if the platform binary did not install.
RUN npm install --global "backlog.md@${BACKLOG_VERSION}" \
    && npm cache clean --force \
    && backlog --version

USER node
WORKDIR /workspace

EXPOSE 6420

# Backlog.md listens on loopback by default, which is unreachable through a published port.
CMD ["backlog", "browser", "--no-open", "--port", "6420", "--host", "0.0.0.0"]
