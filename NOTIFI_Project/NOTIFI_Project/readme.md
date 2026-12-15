# NOTIFI – Academic Resource Sharing Platform

React (Vite) + Spring Boot + MongoDB (GridFS). Share notes, PYQs and project ideas; rate, review, download.

## Run locally
Needs Java 17+, Maven, Node 20+, and MongoDB (local install or an Atlas URI).

```bash
# backend  (http://localhost:8080)
cd notifi-backend
MONGODB_URI="<your mongodb uri>" mvn spring-boot:run     # omit MONGODB_URI to use mongodb://localhost:27017/notifiDB

# frontend (http://localhost:5173)
cd notifi-ui
npm install
npm run dev                                              # uses VITE_API_URL, default http://localhost:8080
```

## Deploy
- **Database**: MongoDB Atlas free M0 cluster. URI must end with `/notifiDB`.
- **Backend**: Render → New Web Service → root dir `notifi-backend`, runtime Docker. Env var `MONGODB_URI`.
- **Frontend**: Vercel → root dir `notifi-ui`. Env var `VITE_API_URL` = your Render URL (no trailing slash).

## API
| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/signup, /api/auth/login | account |
| POST | /api/upload | upload Notes / PYQs / Abstracts / Ideas |
| GET | /api/resources | list all |
| GET | /api/file/{id}?download=true | view / download (counts downloads) |
| POST/PUT/DELETE | /api/rate/{id} | add / edit / delete review |
| DELETE | /api/user/delete-doc/{id}?username= | delete own upload |

Known limit: no JWT yet — the API trusts the username sent by the client.
