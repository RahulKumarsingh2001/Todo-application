# Backend (NotePad)

- Node/Express API
- Mongoose (local MongoDB)

Commands:

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

API endpoints:
- `GET /api/todos`
- `POST /api/todos` { title }
- `PUT /api/todos/:id` { completed | title }
- `DELETE /api/todos/:id`
