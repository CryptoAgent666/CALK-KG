#!/usr/bin/env bash
# Deploy dist/ to calk.kg hosting via FTP/SFTP.
# Creds from scripts/deploy.env (gitignored). Build first: npm run build
# Usage: bash scripts/deploy-site.sh [--dry-run] [--delete]
#   --dry-run : показать, что зальётся, ничего не меняя
#   --delete  : удалять на сервере файлы, которых нет в dist/ (ОПАСНО — по умолчанию выкл)
set -euo pipefail
cd "$(dirname "$0")/.."

# Гард прозы: блокирующий predeploy-шаг (fleet rollout 2026-08-29).
# Сканирует src/ на устаревшие регуляторные значения по scripts/stale-values.json.
node "$(dirname "$0")/check-stale-values.mjs" || { echo "деплой остановлен: устаревшие значения в прозе"; exit 1; }

# Гард реестра: value не должен расходиться с official_value. 30.08.2026 правка
# семи констант тронула только value — пять расхождений нашёл внешний loop_closer,
# а не мы. Теперь ловится до выкладки.
node "$(dirname "$0")/check-ledger-consistency.mjs" || { echo "деплой остановлен: реестр рассогласован"; exit 1; }

# Гард плашки «Данные актуальны на …»: месяц в src/data/dataFreshness.ts не
# отстаёт от подтверждающих сверок реестра и не обгоняет его (21.12.2026: газ,
# алименты и пособия показывали «август» при сверках по октябрь–декабрь).
node "$(dirname "$0")/check-data-freshness.mjs" || { echo "деплой остановлен: плашка «Данные актуальны» расходится с реестром"; exit 1; }

ENV_FILE="scripts/deploy.env"
[ -f "$ENV_FILE" ] || { echo "❌ Нет $ENV_FILE. Скопируй scripts/deploy.env.example → scripts/deploy.env и заполни."; exit 1; }
set -a; # shellcheck disable=SC1090
source "$ENV_FILE"; set +a

[ -f dist/index.html ] || { echo "❌ Нет dist/index.html — сначала: npm run build"; exit 1; }

# Гард «это веб-сборка, а не app»: build:app и ota-publish.sh пересоздают тот же
# dist/. 13.09.2026 деплой сайта шёл параллельно с OTA-сборкой — lftp залил на
# главную app-бандл без AdSense/GA/плашки приложения. В веб-бандле AdSense есть
# всегда (webAds.ts), в app-бандле его вырезает terser — по этому и отличаем.
MAIN_JS="$(grep -o -E 'src="/assets/index-[^"]+\.js"' dist/index.html | head -1 | sed -E 's/src="\/(.*)"/\1/')"
[ -n "$MAIN_JS" ] && [ -f "dist/$MAIN_JS" ] || { echo "❌ В dist/index.html не найден главный чанк — сборка битая"; exit 1; }
grep -q 'adsbygoogle' "dist/$MAIN_JS" || { echo "❌ dist/ — это app-сборка (в $MAIN_JS нет AdSense). Сначала: npm run build; и не запускать build:app/ota-publish параллельно с деплоем"; exit 1; }

: "${DEPLOY_PROTOCOL:?задай DEPLOY_PROTOCOL}"
: "${DEPLOY_HOST:?задай DEPLOY_HOST}"
: "${DEPLOY_USER:?задай DEPLOY_USER}"
: "${DEPLOY_PASS:?задай DEPLOY_PASS}"
# Пароль — только через окружение (open --env-password): в `open -u user,pass` внутри `lftp -c`
# он виден в аргументах процесса любому `ps` на машине (так он попал в журнал сессии 04.12.2026).
export LFTP_PASSWORD="$DEPLOY_PASS"
: "${DEPLOY_REMOTE_DIR:?задай DEPLOY_REMOTE_DIR}"
DEPLOY_PORT="${DEPLOY_PORT:-$([ "$DEPLOY_PROTOCOL" = sftp ] && echo 22 || echo 21)}"

DELETE=""; DRY=""; HTML_ONLY=""; PARALLEL=4; FORCE=""
for a in "$@"; do
  [ "$a" = "--delete" ]  && DELETE="--delete"
  [ "$a" = "--dry-run" ] && DRY="--dry-run"
  # Дозаливка после оборванного деплоя (04.12.2026: хостинг забанил IP посреди фазы HTML,
  # у части файлов не прошёл chmod → 403). --html-only пропускает фазу ассетов,
  # --slow льёт в один поток (меньше шансов на бан), --force-html перезаливает HTML
  # безусловно (--transfer-all: иначе lftp пропустит файлы того же размера, залитые позже сборки,
  # и у них не повторится chmod).
  [ "$a" = "--html-only" ] && HTML_ONLY=1
  [ "$a" = "--slow" ] && PARALLEL=1
  [ "$a" = "--force-html" ] && FORCE="--transfer-all"
done

echo "→ $DEPLOY_PROTOCOL://$DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PORT  →  $DEPLOY_REMOTE_DIR"
echo "   delete=${DELETE:-no}  dry-run=${DRY:-no}  source=$(du -sh dist | cut -f1)"

# Двухфазная заливка: сначала ассеты (JS/CSS с хешами), затем HTML.
# Иначе есть окно, когда свежий HTML уже ссылается на бандл, которого на сервере
# ещё нет → страница отдаётся пустым пререндер-шеллом (404 на assets). Краулеры
# (Яндекс/Google), попавшие в это окно, видят «пустой» сайт.
lftp -c "
set ssl:verify-certificate no;
set ftp:ssl-allow yes;
set ftp:passive-mode on;
set net:max-retries 2; set net:timeout 20;
# КРИТИЧНО: без clobber lftp обновляет файл как DELETE + PUT — в промежутке файл
# отдаёт 404. За один деплой так перезаписывается 350-470 файлов; краулер, попавший
# в это окно, видит пропавшие robots.txt/ассеты (жалобы Яндекс.Вебмастера 08.2026).
# clobber=on перезаписывает файл на месте, без предварительного удаления.
set xfer:clobber on;
open --env-password -u '${DEPLOY_USER}' -p ${DEPLOY_PORT} ${DEPLOY_PROTOCOL}://${DEPLOY_HOST};
$([ -n "$HTML_ONLY" ] && echo "echo '→ Фаза 1/2 пропущена (--html-only)';" || echo "echo '→ Фаза 1/2: ассеты и статика (без HTML)'; mirror -R --verbose --parallel=${PARALLEL} --exclude-glob .DS_Store --exclude-glob .htaccess --exclude-glob *.html --exclude-glob *.html.br --exclude-glob *.html.gz ${DELETE} ${DRY} dist/ '${DEPLOY_REMOTE_DIR}';")
echo '→ Фаза 2/2: HTML';
$([ -n "$HTML_ONLY" ] && echo "mirror -R --verbose --parallel=${PARALLEL} ${FORCE} --include-glob *.html --include-glob *.html.br --include-glob *.html.gz --exclude-glob .DS_Store --exclude-glob .htaccess ${DRY} dist/ '${DEPLOY_REMOTE_DIR}';" || echo "mirror -R --verbose --parallel=${PARALLEL} ${FORCE} --exclude-glob .DS_Store --exclude-glob .htaccess ${DELETE} ${DRY} dist/ '${DEPLOY_REMOTE_DIR}';")
bye
"

# Критичные для краулеров файлы дозаливаем атомарно: put во временное имя + rename.
# Даже при clobber=on это гарантирует, что robots.txt / sitemap.xml НИ В ОДИН момент
# не отдают 404 и не читаются наполовину записанными.
if [ -z "$DRY" ]; then
  for f in robots.txt sitemap.xml; do
    [ -f "dist/$f" ] || continue
    lftp -c "
    set ssl:verify-certificate no; set ftp:ssl-allow yes; set ftp:passive-mode on;
    set net:max-retries 2; set net:timeout 20; set xfer:clobber on;
    open --env-password -u '${DEPLOY_USER}' -p ${DEPLOY_PORT} ${DEPLOY_PROTOCOL}://${DEPLOY_HOST};
    cd '${DEPLOY_REMOTE_DIR}';
    put -O . 'dist/$f' -o '$f.tmp';
    mv '$f.tmp' '$f';
    bye
    " >/dev/null 2>&1 && echo "   ✓ $f обновлён атомарно" || echo "   ⚠ $f: атомарная замена не удалась (файл уже залит обычным mirror)"
  done
fi
echo "✓ Заливка завершена. CDN/Cloudflare не используется — изменения видны сразу (при необходимости очисти кэш браузера)."

# IndexNow: изменившиеся страницы → Яндекс и api.indexnow.org (Bing и др.), как на calk.kz.
# Не роняет деплой: сайт уже обновлён. Состояние — .deploy/indexnow-hashes.json (вне git).
if [ -z "$DRY" ]; then
  node scripts/indexnow-changed.mjs || echo "⚠ IndexNow не отправлен — повторится при следующем деплое (или: node scripts/indexnow-changed.mjs)"
fi
