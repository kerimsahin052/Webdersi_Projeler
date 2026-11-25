# Sprint 9 Backend — Tam CRUD, PATCH, DELETE ve Sorgular

Öğrenci No: **2416501039**

Sprint 9, Sprint 8'deki MongoDB/Mongoose backend'ini genişletir. Etkinlikler artık güncellenebilir, silinebilir, başlıkta aranabilir ve yaklaşan etkinlikler ayrı listelenebilir.

## Kurulum

```bash
cd backend
npm install
```

Gerçek MongoDB Atlas bağlantı adresi yalnızca `backend/.env` dosyasında tutulmalıdır. GitHub'a gerçek Atlas adresi veya parola gönderilmez.

`.env.example` örneği:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/kampus
```

## Seed

```bash
npm run seed
```

Seed her çalıştırmada koleksiyonu temizler ve 6 etkinlik ekler. Sprint 9 gereği en az iki etkinlik geçmiş tarihlidir. Tarihler API tarafında **GG-AA-YYYY** biçimindedir.

## Çalıştırma

```bash
npm run dev
```

Sunucu varsayılan olarak `http://localhost:3000` adresinde çalışır.

## REST sözleşmesi

| Method | Endpoint | Başarılı | Hata |
|---|---|---:|---:|
| GET | `/health` | 200 | — |
| GET | `/events?search=&category=` | 200 | — |
| GET | `/events/upcoming` | 200, tarihe göre sıralı | — |
| GET | `/events/:id` | 200 | 404 |
| POST | `/events` | 201 | 400 |
| PATCH | `/events/:id` | 200, güncel kayıt | 400, 404 |
| DELETE | `/events/:id` | 204, gövde yok | 404 |

Hata yanıtı biçimi:

```json
{
  "error": {
    "message": "..."
  }
}
```

Geçersiz veya bulunamayan etkinlik kimliği her yerde **404** döner.

## Tarih biçimi

API giriş ve çıkışlarında tarih:

```text
GG-AA-YYYY
```

Örnek:

```text
15-10-2026
```

MongoDB'de tarih gerçek `Date` olarak saklanır. `src/utils/date.js` içindeki `parseDate`, `formatDate` ve `todayStart` yardımcıları API biçimi ile veritabanı biçimini birbirine dönüştürür.

Yanlış biçimli veya gerçek olmayan tarih (`2026-12-20`, `31-02-2026`) 400 döner.

## GET /events — arama ve filtre

Örnekler:

```text
GET /events
GET /events?category=Atölye
GET /events?search=atölye
GET /events?search=sprint&category=Atölye
```

`search`, yalnızca `title` alanında büyük/küçük harf duyarsız regex araması yapar. Regex özel karakterleri güvenli biçimde kaçırılır.

## GET /events/upcoming

Bugünün başlangıcından itibaren etkinlikleri getirir:

```text
GET /events/upcoming
```

Sonuçlar önce `date`, aynı tarihte ise `time` alanına göre artan sıralanır. Seed'deki geçmiş tarihli kayıtlar bu listede görünmez.

## PATCH /events/:id

PATCH yalnızca gönderilen alanları değiştirir.

Örnek:

```json
{
  "capacity": 55
}
```

`returnDocument: "after"` sayesinde yanıt güncellenmiş kaydı döndürür. `runValidators: true` sayesinde schema kuralları güncellemede de çalışır.

Boş gövde 400 döner:

```json
{
  "error": {
    "message": "Body is empty"
  }
}
```

Şu alanlar PATCH ile değiştirilemez:

```text
_id, createdAt, updatedAt, __v
```

## DELETE /events/:id

Başarılı silme:

```text
204 No Content
```

204 yanıtında gövde yoktur. Aynı kayıt tekrar silinirse veya id bulunamazsa 404 döner.

## Dosya yapısı

```text
backend/
  src/
    config/database.js
    controllers/event-controller.js
    data/seed-events.js
    models/event-model.js
    routes/event-routes.js
    utils/date.js
    app.js
    seed.js
    server.js
  requests/
    kampus-api.json
    run-results.json   # Runner'dan gerçek çalıştırma sonucu olarak oluşturulur
  .env.example
  .gitignore
  package.json
  README.md
```

## Postman / Newman kontrolü

Bu projedeki `requests/kampus-api.json` slaytlardaki 18 istek / 45 test akışını yerelde kontrol etmek için hazırlanmıştır.

Dersin verdiği collection her zaman son kontroldür. Postman'da URL ile içe aktar veya terminalde:

```bash
newman run https://webdersi.vercel.app/test.json
```

Beklenen sonuç:

```text
18 istek
45 test
0 hata
```

Postman Collection Runner sonucu **Export Results** ile `backend/requests/run-results.json` olarak kaydedilmelidir. Bu dosya gerçek çalıştırma sonucu olmalı; örnek/uydurma sonuç kullanılmamalıdır.

## GitHub güvenliği

GitHub'da bulunmaması gerekenler:

```text
.env
node_modules/
gerçek Atlas bağlantı adresi veya parola
```

`.env.example` repoda bulunmalıdır.
