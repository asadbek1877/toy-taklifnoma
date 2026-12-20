# Тесты

```
node test/static-check.js

npm i --no-save embedded-postgres pg-mem
USE_REAL_PG=1 node test/e2e-server.js     # терминал 1: backend :3999, управление :3998, поддельный Bot API :3997
node test/product-test.js                 # терминал 2 (на чистом сервере)
```

Интерфейс в обычном браузере: `http://localhost:3999/app/?mock&signer=http://localhost:3998&mockuser=101&mocklang=uz`
