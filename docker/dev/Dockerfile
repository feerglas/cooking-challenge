# Development-only container for the cooking-challenge toolchain (decision-2).
# Production is Vercel; this image exists so every Node and npm command runs on
# the version pinned in .nvmrc, regardless of what the host happens to have.
# The board container keeps its own Node 22 and is not touched by this file.

# The base is pinned by digest so a rebuild is identical until someone
# deliberately refreshes it: resolve the current digest with
# `docker buildx imagetools inspect debian:bookworm-slim` and update it here.
FROM debian:bookworm-slim@sha256:e67eeead736ff7bbe258ef088bff683635c561b1fcfefad0806c1df4ab49ce0e

# git and curl clone the plugin and fetch the official Node binaries; gpg,
# dirmngr and gawk are the plugin's Debian dependencies; xz unpacks the
# tarballs and libatomic1 is a shared library the official Node binaries link
# against. No compiler toolchain: node-build installs pre-compiled binaries.
# apt stays on the live bookworm repositories on purpose: distro security
# updates are protection here, not drift.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        dirmngr \
        gawk \
        git \
        gpg \
        libatomic1 \
        xz-utils \
    && rm -rf /var/lib/apt/lists/*

# asdf ships as a pre-compiled Go binary. The release and its per-architecture
# checksum are pinned here so the image build is reproducible and verified.
ARG ASDF_VERSION=v0.20.2
ARG TARGETARCH
RUN set -eu; \
    case "${TARGETARCH}" in \
      amd64) asdf_sha256=6d45e6fab12f50a259b5643adf06a2e77af30a87300b4402440eda09af467a6d ;; \
      arm64) asdf_sha256=356e135a608bdfba34038c1f18c4b82434d7b6d546e30dbf372c61baaa2f442c ;; \
      *) echo "unsupported architecture: ${TARGETARCH}" >&2; exit 1 ;; \
    esac; \
    curl -fsSL -o /tmp/asdf.tar.gz \
      "https://github.com/asdf-vm/asdf/releases/download/${ASDF_VERSION}/asdf-${ASDF_VERSION}-linux-${TARGETARCH}.tar.gz"; \
    printf '%s  /tmp/asdf.tar.gz\n' "${asdf_sha256}" | sha256sum -c -; \
    tar -xzf /tmp/asdf.tar.gz -C /usr/local/bin; \
    rm /tmp/asdf.tar.gz

# Shims for the installed tools live in $HOME/.asdf/shims and resolve the
# version just-in-time from the version file in the working directory.
ENV PATH="/root/.asdf/shims:${PATH}"

# asdf reads the one version file, .nvmrc; no .tool-versions exists anywhere.
RUN printf 'legacy_version_file = yes\n' > /root/.asdfrc

# The plugin and the node-build snapshot it installs through are fetched at
# full commits, never through `asdf plugin add`: in asdf v0.20.2 that command
# runs the freshly cloned, mutable default branch's bin/post-plugin-add hook
# as root, which would execute unpinned upstream code before any pin could be
# verified. Fetching the pinned commit directly runs no plugin code at all
# until the working tree is the reviewed commit. Refresh either pin
# deliberately, to a commit you have reviewed.
ARG ASDF_NODEJS_COMMIT=779c8dc84b3bdab38c2c80622d315c2c3267f74b
ARG NODEBUILD_COMMIT=3bddc03646fea2d06ce726ddf705a8ba15092e0a
RUN set -eu; \
    plugin=/root/.asdf/plugins/nodejs; \
    mkdir -p "${plugin}"; \
    git -C "${plugin}" init --quiet; \
    git -C "${plugin}" remote add origin https://github.com/asdf-vm/asdf-nodejs.git; \
    git -C "${plugin}" fetch --quiet --depth 1 origin "${ASDF_NODEJS_COMMIT}"; \
    git -C "${plugin}" checkout --quiet --detach FETCH_HEAD; \
    test "$(git -C "${plugin}" rev-parse HEAD)" = "${ASDF_NODEJS_COMMIT}"; \
    nodebuild="${plugin}/.node-build"; \
    mkdir -p "${nodebuild}"; \
    git -C "${nodebuild}" init --quiet; \
    git -C "${nodebuild}" remote add origin https://github.com/nodenv/node-build.git; \
    git -C "${nodebuild}" fetch --quiet --depth 1 origin "${NODEBUILD_COMMIT}"; \
    git -C "${nodebuild}" checkout --quiet --detach FETCH_HEAD; \
    test "$(git -C "${nodebuild}" rev-parse HEAD)" = "${NODEBUILD_COMMIT}"

# The pinned node-build snapshot is the one installs use; updating it is a
# deliberate Dockerfile change, never a side effect of an install.
ENV ASDF_NODEJS_SKIP_NODEBUILD_UPDATE=1

# Baking the pin into the image: a change to .nvmrc rebuilds from this layer.
COPY .nvmrc /workspace/.nvmrc
WORKDIR /workspace

# Install exactly what .nvmrc pins, then fail the build if the shim disagrees,
# so the Node version in the image can never drift from .nvmrc unnoticed.
# `node -v` runs through the asdf shim, which resolves .nvmrc through
# legacy_version_file: the same path every later command in the dev service
# takes at run time.
RUN asdf install nodejs "$(cat .nvmrc)" \
    && test "$(node -v)" = "v$(cat .nvmrc)"

# Storybook's Vitest addon (TASK-5) runs the stories as tests in a real
# browser: playwright launches its own chromium build, whose shared-library
# dependencies bookworm-slim does not carry. This is the list playwright
# documents for chromium on bookworm, plus Liberation so rendered text is
# not tofu. fontconfig is explicit because the conf below calls fc-cache.
# Refresh the list deliberately, alongside a playwright upgrade.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        fontconfig \
        fonts-liberation \
        libasound2 \
        libatk-bridge2.0-0 \
        libatk1.0-0 \
        libatspi2.0-0 \
        libcairo2 \
        libcups2 \
        libdbus-1-3 \
        libdrm2 \
        libgbm1 \
        libglib2.0-0 \
        libnspr4 \
        libnss3 \
        libpango-1.0-0 \
        libx11-6 \
        libxcb1 \
        libxcomposite1 \
        libxdamage1 \
        libxext6 \
        libxfixes3 \
        libxkbcommon0 \
        libxrandr2 \
    && rm -rf /var/lib/apt/lists/*

# Without this file every generic family — sans-serif, system-ui, even
# serif — resolves to Liberation Mono, so offline renders and browser
# tests show monospaced type. The conf is in the image, so a rebuild
# reproduces it. The e2e image extends this one and inherits it.
COPY docker/dev/99-cooking-challenge-fonts.conf /etc/fonts/conf.d/99-cooking-challenge-fonts.conf
RUN fc-cache -f \
    && test "$(fc-match -f '%{family}' sans-serif)" = "Liberation Sans" \
    && test "$(fc-match -f '%{family}' system-ui)" = "Liberation Sans" \
    && test "$(fc-match -f '%{family}' serif)" = "Liberation Serif" \
    && test "$(fc-match -f '%{family}' monospace)" = "Liberation Mono"
