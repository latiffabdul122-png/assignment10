# Assignment 10 — Reading List (Express + Mongoose + React)

## Setup & Running Locally

1. **Start MongoDB with Docker Compose**
   ```bash
   cd assignment10
   docker compose up -d
   ```

2. **Configure and start the Express 5 + Mongoose API server**
   ```bash
   cd server
   cp .env.example .env
   npm install
   node --env-file=.env seed.js
   node --env-file=.env server.js
   ```

3. **Configure and start the Viteeact client**
   ```bash
   cd ../client
   cp .env.example .env
   npm install
   npm run dev
   ```

## `rating` Sort Behavior (`asc` vs `desc`)

When sorting by `rating`, documents with `rating: null` (such as unread books without a rating) sort before numeric ratings in ascending order and after numeric ratings in descending order according to MongoDB/BSON type ordering (`null` precedes numbers). In the UI, unrated books sit at one end of the list (`asc` vs `desc`) rather than mixing into the `1`–`5` rating order.

## `curl` Verification Outputs

```text
=== 1. LIST WITH QUERY PARAMS + X-Total-Count ===
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
X-Total-Count: 3
Content-Type: application/json; charset=utf-8
Content-Length: 881
ETag: W/"371-EHkCNGXIdho20GfFFLp0NmabvMw"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"title":"Cosmos","author":{"id":"6b0bfdb1b081904f78e8d496","name":"Carl Sagan"},"year":1980,"genre":"science","read":true,"rating":5,"tags":["astronomy","science"],"createdAt":"2026-11-29T10:25:53.988Z","updatedAt":"2026-11-29T10:25:53.988Z","id":"6b0bfdb1b081904f78e8d49d"},{"title":"The Dispossessed","author":{"id":"6b0bfdb1b081904f78e8d495","name":"Ursula K. Le Guin"},"year":1974,"genre":"science","read":false,"rating":null,"tags":["anarchism","utopia"],"createdAt":"2026-11-29T10:25:53.988Z","updatedAt":"2026-11-29T10:25:53.988Z","id":"6b0bfdb1b081904f78e8d49c"},{"title":"The Left Hand of Darkness","author":{"id":"6b0bfdb1b081904f78e8d495","name":"Ursula K. Le Guin"},"year":1969,"genre":"science","read":true,"rating":5,"tags":["classic","sci-fi","winter"],"createdAt":"2026-11-29T10:25:53.988Z","updatedAt":"2026-11-29T10:25:53.988Z","id":"6b0bfdb1b081904f78e8d49a"}]
=== 2. GET SINGLE BOOK (POPULATED AUTHOR) ===
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 307
ETag: W/"133-dk1xNdd8KaJs5gTxaEeqmaukGbw"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"title":"The Left Hand of Darkness","author":{"id":"6b0bfdb1b081904f78e8d495","name":"Ursula K. Le Guin"},"year":1969,"genre":"science","read":true,"rating":5,"tags":["classic","sci-fi","winter"],"createdAt":"2026-11-29T10:25:53.988Z","updatedAt":"2026-11-29T10:25:53.988Z","id":"6b0bfdb1b081904f78e8d49a"}
=== 3. POST CREATE BOOK (201 + LOCATION) ===
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Location: /api/books/6b0bfeef9ddd7f51600e783d
Content-Type: application/json; charset=utf-8
Content-Length: 273
ETag: W/"111-mbAdGmrs3Vs5eZN5DdbN0AMaGOc"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"title":"Dune","author":{"id":"6b0bfdb1b081904f78e8d497","name":"Barbara Tuchman"},"year":1965,"genre":"fantasy","read":true,"rating":5,"tags":["classic","sand"],"createdAt":"2026-11-29T10:31:11.821Z","updatedAt":"2026-11-29T10:31:11.821Z","id":"6b0bfeef9ddd7f51600e783d"}

=== 4. POST INVALID BODY (400 + DETAILS) ===
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 90
ETag: W/"5a-ahLUgmrGezwEsEtfBHKOb/Nmn9c"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Title is required","details":["Title is required","Year must be at least 1000"]}
=== 5. POST RATING WHEN READ IS FALSE (400) ===
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 107
ETag: W/"6b-AjHL8iDc14YTGj0RD0X2YNuitcI"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Rating is only allowed when read is true","details":["Rating is only allowed when read is true"]}
=== 6. GET MALFORMED ID (400) ===
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 27
ETag: W/"1b-goxCJhkaRe4RNY94h7BDI5WMAnE"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Invalid book id"}
=== 7. GET NON-EXISTENT WELL-FORMED ID (404) ===
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 26
ETag: W/"1a-9K7Ys+5Z9m3qczPTmMk82VGBL7g"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book not found"}
=== 8. POST NON-EXISTENT AUTHOR ID (400) ===
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 91
ETag: W/"5b-pRjymXos25dKcXksc8nvFw+PmSM"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Referenced author does not exist","details":["Referenced author does not exist"]}
=== 9. POST DUPLICATE BOOK CASE-INSENSITIVE (409) ===
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 60
ETag: W/"3c-Pfifm/RdGpsxxo5+6EF7TMvosZA"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"A record with those unique values already exists"}
=== 10. DELETE AUTHOR WITH BOOKS (409) ===
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 52
ETag: W/"34-wFkiFMxrDyZaGPNz+JYMpMzqPLQ"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Cannot delete author who still has books"}
=== 11. DELETE CREATED BOOK (204 THEN 404) ===
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 26
ETag: W/"1a-9K7Ys+5Z9m3qczPTmMk82VGBL7g"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book not found"}
=== 12. GET /api/stats ===
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 265
ETag: W/"109-zoR7wgVxiWL7NI1rw+oPzr2STa4"
Date: Sun, 29 Nov 2026 10:31:11 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"totalBooks":8,"totalAuthors":4,"readBooks":4,"unreadBooks":4,"ratedBooks":4,"averageRating":4.75,"byGenre":[{"genre":"science","count":3},{"genre":"fantasy","count":2},{"genre":"non-fiction","count":1},{"genre":"history","count":1},{"genre":"fiction","count":1}]}
```

## `mongosh` Inspection Outputs

```text
=== db.books.findOne() ===
{
  _id: ObjectId('6b0bfdb1b081904f78e8d49a'),
  title: 'The Left Hand of Darkness',
  author: ObjectId('6b0bfdb1b081904f78e8d495'),
  year: 1969,
  genre: 'science',
  read: true,
  rating: 5,
  tags: [
    'classic',
    'sci-fi',
    'winter'
  ],
  __v: 0,
  createdAt: ISODate('2026-11-29T10:25:53.988Z'),
  updatedAt: ISODate('2026-11-29T10:25:53.988Z')
}
=== db.authors.findOne() ===
{
  _id: ObjectId('6b0bfdb1b081904f78e8d495'),
  name: 'Ursula K. Le Guin',
  born: 1929,
  __v: 0,
  createdAt: ISODate('2026-11-29T10:25:53.985Z'),
  updatedAt: ISODate('2026-11-29T10:25:53.985Z')
}
=== db.books.getIndexes() ===
[
  {
    v: 2,
    key: {
      _id: 1
    },
    name: '_id_'
  },
  {
    v: 2,
    key: {
      author: 1,
      title: 1
    },
    name: 'author_1_title_1',
    background: true,
    unique: true,
    collation: {
      locale: 'en',
      caseLevel: false,
      caseFirst: 'off',
      strength: 2,
      numericOrdering: false,
      alternate: 'non-ignorable',
      maxVariable: 'punct',
      normalization: false,
      backwards: false,
      version: '57.1'
    }
  }
]
```

* **`db.books.findOne()`**: Shows a sample book document stored in MongoDB, including its `ObjectId` `_id`, `author` `ObjectId` reference, `year`, `genre`, `read`, `rating`, `tags`, and timestamps.
* **`db.authors.findOne()`**: Shows a sample author document in the `authors` collection (`_id`, `name`, `born`, and timestamps).
* **`db.books.getIndexes()`**: Lists all indexes on `books`, including `_id_` and the compound unique index on `author` and `title` configured with case-insensitive collation.

## Reasoning Questions

1. **Persistence (`docker compose down` vs `docker compose down -v`)**:
      Running `docker compose down` stops and removes the containers and network while keeping the named Docker volume intact, so your MongoDB collections and documents persist across restarts. Running `docker compose down -v` also deletes attached volumes, wiping the database back to an empty state that requires re-running `seed.js`.

2. **Duplicate `11000` error (`unique` index vs validator, and turning it into `409`)**:
      A Mongoose `unique` option creates a MongoDB unique index rather than a schema validation rule, and case-insensitive uniqueness on `author` + `title` requires index collation (`strength: 2`) enforced by MongoDB. When a duplicate insert or update hits that index, MongoDB returns a duplicate key error (`code === 11000`), which the API error handler catches and translates into HTTP `409 Conflict` instead of a generic `500` server error.

3. **Update validators (`findByIdAndUpdate` without vs with `runValidators: true`, and why `find` -> mutate -> `save()` is required)**:
      By default, `findByIdAndUpdate` skips Mongoose schema validators during updates, whereas passing `{ runValidators: true }` enables field-level validation on the updated paths. However, cross-field rules (such as disallowing a rating when `read` is `false`) are cleaner with `find` -> mutate -> `save()` because the full document and validation logic execute consistently.

4. **Malformed ID vs well-formed non-existent ID (Mongoose behavior vs API `400`/`404`)**:
      A malformed ID (not a valid 24-hex `ObjectId`) causes Mongoose to throw a `CastError` when casting the route parameter, which the API maps to HTTP `400 Bad Request`. A well-formed `ObjectId` that matches no document resolves to `null` without throwing, allowing the route handler to return HTTP `404 Not Found`.

5. **Embedding (`tags`) vs referencing (`author`) + one app change that would flip one choice**:
      `tags` are embedded on each book because they are small book-specific labels read with the book, whereas `author` is referenced by `ObjectId` to avoid duplicating author data and enforce relational checks like blocking author deletion when books exist. Adding rich shared author profiles/pages would reinforce referencing `author`, whereas treating author strictly as a plain display label without shared entities or deletion checks could favor embedding.

6. **Deleting an author with books after removing the check + how many queries `populate` sends for 10 books**:
      Removing the author-books check before deleting an author would leave books pointing to a non-existent author `_id`, resulting in dangling references or `null` populated authors. When `.populate("author")` runs on 10 books, Mongoose queries `books` (1 query) and batches the distinct author IDs into a query on `authors` (typically 1 additional query rather than 10 separate queries).

7. **Connection string locations, what is committed, and how a classmate/hosted DB changes it without editing code**:
      The MongoDB connection string (`MONGODB_URI`) is loaded from environment configuration (`.env` / `.env.example` / `docker-compose.yml`). `.env.example` and `docker-compose.yml` are committed, while local `.env` files are ignored, so a classmate or hosted environment can switch databases without touching code by setting `MONGODB_URI` in their `.env` or deployment environment variables.
