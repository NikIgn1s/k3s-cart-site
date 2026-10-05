#!/usr/bin/env bash
kubectl delete ingress shop-ingress -n shop
kubectl delete hpa api-hpa -n shop
kubectl delete deployment web -n shop
kubectl delete service web-svc -n shop
kubectl delete deployment api -n shop
kubectl delete service api-svc -n shop
kubectl delete deployment mongo -n shop
kubectl delete service mongo-svc -n shop
kubectl delete pvc mongo-pvc -n shop
kubectl delete namespace shop
