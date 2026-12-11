# EventHive – Event & Ticket Booking Platform

A modular RESTful backend API for managing community events, ticket bookings, seat availability, and role-based event organization.

## 🛠️ Technologies

- Node.js & TypeScript
- Express.js 5
- PostgreSQL (pg)
- bcryptjs
- JSON Web Token (JWT)
- dotenv
- tsx

## ✨ Features

- User registration and login with JWT authentication.
- Role-based access control (attendee and organizer).
- Create, view, search, update, and delete events.
- Book tickets with automatic price calculation.
- Real-time seat availability management.
- View personal booking history.
- Cancel bookings and restore available seats.
- Event ownership and booking validation.
- Centralized error handling and parameterized SQL queries.

## 📁 Project Structure

```text
src/
├── config/
├── middleware/
├── modules/
│   ├── auth/
│   ├── event/
│   └── booking/
├── utils/
├── app.ts
└── server.ts

README.md
package.json
tsconfig.json
```

## ⚙️ Installation & Setup

**1. Clone the repository**

```bash
git clone <your-repository-url>
cd eventhive
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment variables**

Create a `.env` file:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/eventhive_db
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

**4. Create PostgreSQL database**

```sql
CREATE DATABASE eventhive_db;
```

**5. Run the development server**

```bash
npm run dev
```

Server: `http://localhost:4000`

## 🌐 API Endpoints

Base URL: `/api/v1`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register user |
| POST | `/auth/login` | Public | User login |
| POST | `/events` | Organizer | Create event |
| GET | `/events` | Public | Get all events / Search |
| GET | `/events/:id` | Public | Get event details |
| PATCH | `/events/:id` | Owner | Update event |
| DELETE | `/events/:id` | Owner | Delete event |
| POST | `/bookings` | Authenticated | Book tickets |
| GET | `/bookings` | Authenticated | Get own bookings |
| PATCH | `/bookings/:id/cancel` | Booking Owner | Cancel booking |

## 🔐 Authentication

Protected endpoints require a JWT token in the Authorization header.

```http
Authorization: Bearer <JWT_TOKEN>
```

Both `attendee` and `organizer` roles are supported with appropriate permissions.

## 🗄️ Database

PostgreSQL database with three relational tables:

- **users** – User information and roles.
- **events** – Event details and seat availability.
- **bookings** – Ticket reservations and booking status.

## 👨‍💻 Author

**Swarup Sikder**

EventHive – Assignment 2

*Built with Node.js, TypeScript, Express.js, and PostgreSQL.*
✅ Setup Instruction:
# npm install express

# server.ts >
>> test run
const express = require('express');
const app = express()
const port = 4000

app.get('/', (req, res) => {
res.send('Hello World!')
})

app.listen(port, () => {
console.log(`Example app listening on port ${port}`)
})

# npm i --save-dev @types/express

# npm i tsx

# add script line

{
"dependencies": {
"express": "^5.3.0",
"tsx": "^4.23.15"
},
"devDependencies": {
"@types/express": "^5.0.6",
"typescript": "^7.0.2"
},
"allowScripts": {
"express@5.3.0": true
},
"scripts": {
"dev": "tsx watch ./src/server.ts" <<<<<<<
}
}

# npm run dev
>> setup NEON_DB
# npm i pg
# npm i @types/pg
# npm i bcryptjs
# npm i jsonwebtoken
# npm i @types/jsonwebtoken
>> Global Error Handler
# npm i cors
# npm i @types/cors
# npm i cookie-parser
# npm i @types/cookie-parser

>> Final Build >>
# npx tsc
# npm run build
# npm start (test run)

>> Vercel Deploy >>
# vercel login
# vercel --prod





✅ .env.example:

PORT=4000
DATABASE_URL=postgresql://neondb_owner:npg_oiU7JM8XHYTy@ep-sweet-rain-bivcs6x6.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=false&channel_binding=require
JWT_SECRET=sdjfsdfgjsdfj8798789sfd
JWT_REFRESH_SECRET=hghgfhgtytyyttytytytf676ghhg
JWT_EXPIRY_TIME=604800000





✅ GitHub Repo (Public):      https://github.com/swarupSikder/even-hive.git
✅ Live Deployment (Public):  https://event-hive-xi-eight.vercel.app/
✅ Interview Video (Public):  
((JWT))
JWT Authentication Flow: How do JSON Web Tokens work for stateless authentication, and how do you securely verify them in Express middleware?
https://drive.google.com/file/d/12lHAH2bBViXkKGYBGxng_05PW4Gd4QjE/view?usp=sharing


((RBAC))
If the event's organizer_id equals req.user.id, return 403 Forbidden (organizers cannot book their own events
https://drive.google.com/file/d/1zGh2uBG0PbjhgUjyv2-jajV5h7LH3Wwx/view?usp=sharing