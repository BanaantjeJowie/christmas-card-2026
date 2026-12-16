#!/bin/sh
set -eu

if [ "$(id -u)" -eq 0 ]; then
  mkdir -p /app/data
  chown -R nodejs:nodejs /app/data
  exec su-exec nodejs "$@"
fi

exec "$@"
