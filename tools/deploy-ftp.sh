#!/bin/bash
# Uploads dist/ into htdocs/ on InfinityFree over FTPS (explicit TLS on port 21).
# The FTP password is typed by the owner at the prompt; it is not stored anywhere and never written to a file.
# Usage: tools/deploy-ftp.sh            (FTP user and host default to this site's account)
set -euo pipefail
cd "$(dirname "$0")/.."
FTP_USER="${FTP_USER:?set FTP_USER to the hosting account username (InfinityFree > FTP Details)}"
FTP_HOST="${FTP_HOST:-ftpupload.net}"

node build.mjs --release
read -r -s -p "FTP password for $FTP_USER (InfinityFree client area > FTP Details > Show): " FTP_PASS; echo
CFG=$(mktemp); chmod 600 "$CFG"; trap 'rm -f "$CFG"' EXIT
printf 'user = "%s:%s"\n' "$FTP_USER" "$FTP_PASS" > "$CFG"; unset FTP_PASS

count=0
while IFS= read -r -d '' f; do
  rel="${f#dist/}"
  # InfinityFree answers 451 when connections come too fast: wait and retry each file up to 5 times.
  for attempt in 1 2 3 4 5; do
    if curl -sS --fail --ssl-reqd --ftp-create-dirs -K "$CFG" -T "$f" "ftp://$FTP_HOST/htdocs/$rel"; then break; fi
    [ "$attempt" = 5 ] && { echo "giving up on $rel"; exit 1; }
    echo "retry $rel in $((attempt * 5))s"; sleep $((attempt * 5))
  done
  count=$((count + 1)); echo "uploaded $rel"; sleep 1
done < <(find dist -type f -print0)
echo "done: $count files uploaded to $FTP_HOST/htdocs"
# InfinityFree's default page would win over our index.html only if it were named index2.html; remove it if present.
curl -sS --ssl-reqd -K "$CFG" "ftp://$FTP_HOST/" -Q "DELE htdocs/index2.html" >/dev/null 2>&1 && echo "removed default index2.html" || true
