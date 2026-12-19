#!/bin/bash
set -eu
docker run --rm --cap-add NET_ADMIN --shm-size=512m \
 -v "$PWD/tests/network:/work:ro" -v "$PWD/routelatch.zip:/routelatch.zip:ro" \
 routelatch-audit bash run.sh "$@"
