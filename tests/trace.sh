#!/bin/bash
set -eu
dir=$(mktemp -d "$HOME/snap/firefox/common/routelatch.XXXXXX")
trap 'rm -rf "$dir"' EXIT
export MOZ_LOG="nsHostResolver:5,nsSocketTransport:5"
export MOZ_LOG_FILE="$dir/net"
python3 tests/firefox.py
sed -n 's/.*Resolving host \[\([^]]*\)\].*/\1/p' "$dir"/* | sort | uniq -c
