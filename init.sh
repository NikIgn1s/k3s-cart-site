#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
export KUBECONFIG="${KUBECONFIG:-$HOME/.kube/students (2).yaml}"

if [[ ! -r "$KUBECONFIG" ]]; then
    printf 'Kubeconfig not found or unreadable: %s\n' "$KUBECONFIG" >&2
    exit 1
fi

if [[ $# -gt 1 || ( $# -eq 1 && -z "${1%/}" ) ]]; then
    printf 'Usage: bash init.sh [registry/account-or-project]\n' >&2
    exit 1
fi

chart="$SCRIPT_DIR/helm/shop"
values="$SCRIPT_DIR/helm/values-twc.yaml"
images=()

helm lint "$chart" -f "$values" --strict

if [[ $# -eq 1 ]]; then
    registry="${1%/}"
    tag="$(date -u +%Y%m%dT%H%M%SZ)-${RANDOM}"
    for component in api web; do
        directory=backend
        if [[ $component == web ]]; then
            directory=frontend
        fi
        repository="$registry/shop-$component"
        docker build --platform linux/amd64 -t "$repository:$tag" "$SCRIPT_DIR/$directory"
        images+=(--set-string "$component.image.repository=$repository" --set-string "$component.image.tag=$tag")
    done
    docker push "$registry/shop-api:$tag"
    docker push "$registry/shop-web:$tag"
fi

helm upgrade --install shop "$chart" -n ignatenkona --create-namespace \
    -f "$values" "${images[@]}" --wait --timeout 7m
