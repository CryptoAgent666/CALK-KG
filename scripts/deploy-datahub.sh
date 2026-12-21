#!/usr/bin/env bash
# Выкладка dist/ на DATA_HUB (calc-web за datahub-caddy), куда calk.kg переезжает с hoster.kg.
#
# Схема как у calk-au/calk-ca/calk.nz: файлы лежат в /opt/data_hub/calc-web/sites/calk.kg/,
# calc-web отдаёт их по Host, datahub-caddy держит TLS и заголовки (блок `https://calk.kg {`
# в /opt/data_hub/deploy/caddy/Caddyfile, подготовлен 04.12.2026).
# Пока DNS calk.kg смотрит на hoster.kg, это «тёплая» копия: живой сайт по-прежнему
# выкладывает scripts/deploy-site.sh. После переключения DNS на Cloudflare — основной путь.
#
# Usage: npm run build && bash scripts/deploy-datahub.sh
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f dist/index.html ] || { echo "❌ Нет dist/index.html — сначала: npm run build"; exit 1; }
node scripts/check-stale-values.mjs || { echo "деплой остановлен: устаревшие значения в прозе"; exit 1; }
node scripts/check-ledger-consistency.mjs || { echo "деплой остановлен: реестр рассогласован"; exit 1; }
node scripts/check-data-freshness.mjs || { echo "деплой остановлен: плашка «Данные актуальны» расходится с реестром"; exit 1; }

HOST="${DATAHUB_SSH:-konstantin@15.235.166.95}"
DEST="/opt/data_hub/calc-web/sites/calk.kg/"

# --delete только внутри каталога сайта и с исключением /ota/ (правило флота: никогда голый --delete).
rsync -az --delete --exclude='/ota/' --exclude='.DS_Store' dist/ "$HOST:$DEST"
echo "✓ dist/ → $HOST:$DEST"

# Проверка с самого сервера (снаружи ответ зависит от DNS и сети).
ssh "$HOST" 'for p in / /calculator/customs/ /.well-known/apple-app-site-association; do
  curl -sk -o /dev/null --resolve calk.kg:443:127.0.0.1 -w "  $p %{http_code} %{content_type}\n" "https://calk.kg$p"; done'

# Cloudflare: после переезда зоны впишите её id в CF_ZONE_KG (и calk.kg в права токена ~/.cf_token).
CF_ZONE="${CF_ZONE_KG:-}"
CF_TOKEN="$(cat "$HOME/.cf_token" 2>/dev/null || printf '%s' "${CF_API_TOKEN:-}")"
if [ -n "$CF_ZONE" ] && [ -n "$CF_TOKEN" ]; then
  curl -fsS -X POST -H "Authorization: Bearer $CF_TOKEN" -H "Content-Type: application/json" \
    "https://api.cloudflare.com/client/v4/zones/$CF_ZONE/purge_cache" --data '{"purge_everything":true}' >/dev/null \
    && echo "✓ Cloudflare cache purged." || echo "⚠ cache purge failed — purge manually in Cloudflare."
fi
