# Kampüs Etkinlik API — Sprint 10

Sprint 10 ile API'ye kullanıcı kaydı, giriş, JWT kimlik doğrulama ve etkinlik sahipliği eklendi. Sprint 9'daki GET, arama, filtre ve upcoming uçları korunur.

## Kurulum

```bash
npm install
```

Gerçek değerler sadece `backend/.env` dosyasında tutulur. `.env` Git'e gönderilmez.

`.env.example` alanları:

```text
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/kampus
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1h
```

Gerçek `JWT_SECRET` uzun ve rastgele olmalıdır. Kodda secret için yedek/fallback değer yoktur.

## Çalıştırma

```bash
npm run seed
npm run dev
```

Seed her çalıştığında kullanıcıları ve etkinlikleri temizler, bcrypt ile hash'lenmiş parolaya sahip bir seed kullanıcısı oluşturur ve 6 etkinliği bu kullanıcıya bağlar.

## Hata biçimi

Tüm hata yanıtları şu biçimdedir:

```json
{
  "error": {
    "message": "..."
  }
}
```

## Auth sözleşmesi

### POST /auth/register

İstek:

```json
{
  "name": "Ayşe",
  "email": "ayse@ornek.com",
  "password": "gizli123"
}
```

- Başarılı: `201`
- Eksik alan veya 6 karakterden kısa parola: `400`
- Aynı e-posta: `409`
- Yanıtta `passwordHash` bulunmaz.

### POST /auth/login

İstek:

```json
{
  "email": "ayse@ornek.com",
  "password": "gizli123"
}
```

Başarılı `200` yanıtı:

```json
{
  "token": "...",
  "user": {
    "_id": "...",
    "name": "Ayşe",
    "email": "ayse@ornek.com"
  }
}
```

Olmayan kullanıcı ve yanlış parola aynı `401` mesajını döndürür.

### GET /auth/me

`Authorization: Bearer <token>` ister.

- Geçerli token: `200`
- Token yok, bozuk, yanlış secret ile imzalı veya süresi dolmuş: `401`

## Event sözleşmesi

Okuma uçları herkese açıktır:

| Method | Endpoint | Başarılı | Hata |
|---|---|---:|---:|
| GET | `/health` | 200 | - |
| GET | `/events?search=&category=` | 200 | - |
| GET | `/events/upcoming` | 200 | - |
| GET | `/events/:id` | 200 | 404 |

Yazma uçları JWT ister:

| Method | Endpoint | Başarılı | Hata |
|---|---|---:|---:|
| POST | `/events` | 201 | 400, 401 |
| PATCH | `/events/:id` | 200 | 400, 401, 403, 404 |
| DELETE | `/events/:id` | 204 | 401, 403, 404 |

### Sahiplik

Her etkinliğin `owner` alanı vardır ve `User` modeline ObjectId referansıdır. `owner`, POST body'den kabul edilmez; doğrulanmış token'daki kullanıcı kimliği ile sunucu tarafından yazılır.

PATCH ve DELETE sırasında sıra şöyledir:

1. ID geçerli mi / etkinlik var mı? Yoksa `404`.
2. Etkinliğin `owner` değeri token sahibine ait mi? Değilse `403`.
3. İşlem uygulanır. PATCH `200`, DELETE `204`.

PATCH ile `_id`, `owner`, `createdAt`, `updatedAt` ve `__v` değiştirilemez.

## Tarih biçimi

API tarihleri `GG-AA-YYYY` biçiminde alır ve döndürür. MongoDB'de gerçek `Date` tutulur.

## Dosya yapısı

```text
backend/
  src/
    config/database.js
    middleware/auth.js
    models/user-model.js
    models/event-model.js
    controllers/auth-controller.js
    controllers/event-controller.js
    routes/auth-routes.js
    routes/event-routes.js
    data/seed-events.js
    utils/date.js
    app.js
    server.js
    seed.js
  requests/kampus-api.json
  .env.example
  .gitignore
  package.json
```

## Güvenlik

GitHub'da bulunmamalı:

- `.env`
- `node_modules`
- gerçek MongoDB Atlas bağlantı adresi/parolası
- gerçek `JWT_SECRET`

Kodda `JWT_SECRET` için sabit veya fallback değer kullanılmaz; secret yalnızca `process.env.JWT_SECRET` üzerinden okunur.
