# Развёртывание магазина в Kubernetes

Положите `twc-ambitious-cepheus-config.yaml` рядом с `init.sh` и `stop.sh`. Оба скрипта используют этот kubeconfig для работы с пространством имён `ignatenkona`. Файл содержит учётные данные и добавлен в `.gitignore`.

## Запуск

Запускайте команды из корня проекта в Bash (на Windows подойдёт WSL с доступом к Docker и `kubectl`). Нужен реестр контейнеров, в который вы можете публиковать образы и из которого кластер может их скачивать. Ниже пример для Docker Hub. Замените `my-account` на имя своего аккаунта. Если репозитории закрытые, настройте `imagePullSecrets` для ServiceAccount `default` в `ignatenkona` перед запуском.

```bash
docker login
bash ./init.sh docker.io/my-account
```

Скрипт проверяет подключение к кластеру, собирает и публикует образы `shop-api` и `shop-web`, затем разворачивает магазин в `ignatenkona`.

## Доступ к магазину

Проверьте, что поды готовы к работе, и запустите `port-forward`.

```bash
kubectl --kubeconfig=./twc-ambitious-cepheus-config.yaml -n ignatenkona get pods
kubectl --kubeconfig=./twc-ambitious-cepheus-config.yaml -n ignatenkona port-forward svc/web-svc 8080:80
```

Откройте `http://localhost:8080` и оставьте терминал с `port-forward` открытым, пока пользуетесь магазином.

## Остановка

```bash
bash ./stop.sh
```

Остановка удаляет ресурсы магазина, включая PVC с данными MongoDB. Пространство имён `ignatenkona` сохраняется.
