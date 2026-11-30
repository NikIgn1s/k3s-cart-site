#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
export KUBECONFIG="$SCRIPT_DIR/twc-ambitious-cepheus-config.yaml"

if [[ ! -r "$KUBECONFIG" ]]; then
    printf 'Kubeconfig not found or unreadable: %s\n' "$KUBECONFIG" >&2
    exit 1
fi

if [[ $# -ne 1 || -z "${1%/}" ]]; then
    printf 'Usage: bash init.sh <registry>/<account-or-project>\n' >&2
    exit 1
fi

registry="${1%/}"
tag="$(date -u +%Y%m%dT%H%M%SZ)-${RANDOM}"
api_image="$registry/shop-api:$tag"
web_image="$registry/shop-web:$tag"

kubectl --request-timeout=10s get --raw=/version >/dev/null

docker build --platform linux/amd64 -t "$api_image" "$SCRIPT_DIR/backend"
docker build --platform linux/amd64 -t "$web_image" "$SCRIPT_DIR/frontend"
docker push "$api_image"
docker push "$web_image"

kubectl create namespace ignatenkona --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -f "$SCRIPT_DIR/db-deploy.yaml"
sed "s|image: shop-api:latest[[:space:]]*$|image: $api_image|" "$SCRIPT_DIR/api-deploy.yaml" | kubectl apply -f -
sed "s|image: shop-web:latest[[:space:]]*$|image: $web_image|" "$SCRIPT_DIR/web-deploy.yaml" | kubectl apply -f -
kubectl apply -f "$SCRIPT_DIR/autoscale.yaml"
