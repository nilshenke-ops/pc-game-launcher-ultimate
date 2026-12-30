#!/usr/bin/env bash
# Builds the Windows program of HÖHENRAUSCH (works on Linux too) and puts it where the website serves it. The programs that are
# already installed read app.json and fetch the new EXE by themselves: raise <Version> in Hoehenrausch.csproj first.
set -euo pipefail
cd "$(dirname "$0")"
OUT="$(mktemp -d)"; TO="../web/public/hoehenrausch/app"
dotnet build -c Release -o "$OUT" --nologo -v quiet
V="$(sed -n 's:.*<Version>\(.*\)</Version>.*:\1:p' Hoehenrausch.csproj)"
mkdir -p "$TO"; cp "$OUT/HOEHENRAUSCH.exe" "$TO/HOEHENRAUSCH-Setup.exe"
printf '{ "version": "%s", "file": "HOEHENRAUSCH-Setup.exe", "sha256": "%s", "size": %s }\n' "$V" "$(sha256sum "$TO/HOEHENRAUSCH-Setup.exe" | cut -d' ' -f1)" "$(stat -c %s "$TO/HOEHENRAUSCH-Setup.exe")" > "$TO/app.json"
rm -rf "$OUT"; cat "$TO/app.json"
