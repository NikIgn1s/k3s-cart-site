# Магазин в Kubernetes

## Установка и обновление

Понадобятся Helm 3, kubectl и kubeconfig. Храните файл подключения вне репозитория и укажите свой путь в `KUBECONFIG`. Запускайте команды в Bash из корня проекта.

```bash
export KUBECONFIG="$HOME/.kube/students (2).yaml"
helm upgrade --install shop ./helm/shop -n ignatenkona --create-namespace \
  -f helm/values-twc.yaml --wait --timeout 7m
helm test shop -n ignatenkona
kubectl -n ignatenkona port-forward svc/shop-web 8080:80
```

Откройте http://localhost:8080 и оставьте терминал с пробросом порта открытым. Команда `helm test` проверяет главную страницу и ответ API через Nginx. Для успешного теста API должен подтвердить подключение к MongoDB.

Команда `bash ./init.sh` выполняет ту же установку с готовыми образами. Для сборки своей версии выполните `docker login`, затем `bash ./init.sh docker.io/my-account`, подставив свой аккаунт. Скрипт публикует оба образа с уникальным тегом и передаёт его Helm. Для воспроизводимого отката используйте уникальные теги. Публикация нового `latest` сама по себе не перезапускает поды.

## Настройки

Общие параметры находятся в [values.yaml](helm/shop/values.yaml). Для учебного кластера [values-twc.yaml](helm/values-twc.yaml) задаёт хранилище `local-path`, уменьшенные запросы ресурсов и по одной реплике сайта и API без HPA. Для другого кластера с классом по умолчанию опустите `-f helm/values-twc.yaml`.

- При включённом HPA число реплик API зависит от загрузки CPU. Потребуется Metrics Server. Для фиксированного числа реплик задайте `api.autoscaling.enabled=false` и `api.replicas`.
- Для внешнего доступа задайте `ingress.enabled=true`, `ingress.host` и класс установленного контроллера в `ingress.className`. Для HTTPS укажите `ingress.tlsSecret`.
- При установке Helm генерирует пароль MongoDB и повторно использует его при обновлении. Можно указать `mongo.existingSecret` с ключом `password` для пользователя `root`. Пароль подставляется в URI, используйте буквы и цифры.

Манифесты в корне относятся к прежней установке через kubectl. Helm создаёт отдельные ресурсы с префиксом релиза. Для подключения прежней базы сначала остановите старый экземпляр MongoDB, затем укажите `mongo.persistence.existingClaim=mongo-pvc` и `mongo.existingSecret` с действующим паролем. Передавайте эти параметры при каждом обновлении.

## Проверка конфигурации и релиза

Первые две команды работают локально. Последние две запрашивают состояние и историю релиза в кластере.

```bash
helm lint ./helm/shop --strict -f helm/values-twc.yaml
helm template shop ./helm/shop -f helm/values-twc.yaml --show-only templates/api-deployment.yaml
helm status shop -n ignatenkona
helm history shop -n ignatenkona
```

## Откат

После первого обновления можно вернуть предыдущую ревизию командой `helm rollback shop 0 -n ignatenkona --wait`. Данные MongoDB при этом сохраняют текущее состояние.

## Удаление

`helm uninstall shop -n ignatenkona --wait` или `bash ./stop.sh` удаляет релиз, включая созданные чартом PVC и Secret. Чтобы сохранить данные независимо от релиза, подключите заранее созданные PVC и Secret через `existingClaim` и `existingSecret`.
