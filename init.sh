set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

docker build -t shop-api:latest "$SCRIPT_DIR/backend"
docker build -t shop-web:latest "$SCRIPT_DIR/frontend"

docker save shop-api:latest | sudo k3s ctr images import -
docker save shop-web:latest | sudo k3s ctr images import -

kubectl create namespace shop --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -f "$SCRIPT_DIR/db-deploy.yaml"
kubectl apply -f "$SCRIPT_DIR/api-deploy.yaml"
kubectl apply -f "$SCRIPT_DIR/web-deploy.yaml"
kubectl apply -f "$SCRIPT_DIR/autoscale.yaml"
kubectl apply -f "$SCRIPT_DIR/gateway.yaml"
