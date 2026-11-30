#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
export KUBECONFIG="$SCRIPT_DIR/twc-ambitious-cepheus-config.yaml"

if [[ ! -r "$KUBECONFIG" ]]; then
    printf 'Kubeconfig not found or unreadable: %s\n' "$KUBECONFIG" >&2
    exit 1
fi

kubectl delete --ignore-not-found \
    -f "$SCRIPT_DIR/gateway.yaml" \
    -f "$SCRIPT_DIR/autoscale.yaml" \
    -f "$SCRIPT_DIR/web-deploy.yaml" \
    -f "$SCRIPT_DIR/api-deploy.yaml" \
    -f "$SCRIPT_DIR/db-deploy.yaml"
