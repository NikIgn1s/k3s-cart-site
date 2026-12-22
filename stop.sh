#!/usr/bin/env bash
set -euo pipefail

export KUBECONFIG="${KUBECONFIG:-$HOME/.kube/students (2).yaml}"

if [[ ! -r "$KUBECONFIG" ]]; then
    printf 'Kubeconfig not found or unreadable: %s\n' "$KUBECONFIG" >&2
    exit 1
fi

helm uninstall shop -n ignatenkona --ignore-not-found --wait
