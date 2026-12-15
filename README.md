# Individual project: Server Messenger

## Description:

**Server Messenger** is the back-end server for a real-time chat application. It provides a secure `RESTful API` and `WebSocket` (`Socket.IO`) server that handles user authentication, session management, real-time messaging, unread notifications, live user online/offline presence tracking, and avatar uploads.

## Features:

1. **Real-Time Communication (`Socket.IO`):**
   - Bidirectional `WebSocket` events for instant message delivery (`newMessage`), live message edits (`updateMessage`), and message deletions (`deleteMessage`).
   - Real-time notification synchronization (`addNotification`, `deleteNotification`).
   - Live user presence tracking (`register`, `disconnect`, `updateUserStatus` broadcasting `online`/`offline` states).

2. **Authentication & Session Management:**
   - Secure user registration and login with `bcrypt` password hashing.
   - Dual-token session architecture stored in `MongoDB` (`15-minute` access tokens + `30-day` refresh tokens in `httpOnly`, `Secure`, `SameSite=None` cookies).
   - Endpoints:
     - `POST /auth/register` — register a new user account.
     - `POST /auth/login` — authenticate user and start a session.
     - `POST /auth/refresh` — refresh expired access tokens using `refreshToken` cookies.
     - `POST /auth/logout` — terminate active session, clear cookies, and set user status to `offline`.

3. **Message & Notification Management:**
   - Persistent message storage with sender/recipient references and automatic timestamps.
   - Endpoints (protected by `authenticate` middleware):
     - `GET /message/:toId` — retrieve full conversation history with a specific user.
     - `POST /message/:toId` — send a new message and create an unread notification.
     - `PATCH /message/:messageId` — edit an existing message in real time.
     - `DELETE /message/:messageId` — delete a message and its associated notifications.
     - `GET /message/notifications` — retrieve unread message notifications.
     - `DELETE /message/notifications` — clear selected notifications by IDs.

4. **User Management & Avatar Uploads:**
   - Multipart file upload handling via `Multer` with automatic routing to `Cloudinary` (`ENABLE_CLOUDINARY=true`) or local `/uploads` directory.
   - Endpoints (protected by `authenticate` middleware):
     - `GET /user/all` — retrieve sorted list of registered users (`sortBy`, `sortOrder`).
     - `PATCH /user/:userId` — update user profile (`name`, `email`, `password`, and `photo` avatar).

5. **Validation, Logging & Security:**
   - Request payload validation using `Joi` schemas (`registerUserSchema`, `loginUserSchema`, `messageSchema`, `updateUserSchema`).
   - Structured HTTP request logging via `pino-http` (`pino-pretty`).
   - Centralized HTTP error handling (`http-errors`) and strict `CORS` policy.

## Architecture:

1. **Database (`MongoDB` & `Mongoose`):**
   - `users` — user profiles (`name`, `email`, hashed `password`, `photo`, `status`).
   - `messages` — chat messages (`message`, `fromId`, `toId`, timestamps).
   - `notifications` — unread message references (`messageId`, `fromId`, `toId`).
   - `sessions` — active user sessions (`userId`, `accessToken`, `refreshToken`, expiration dates).

2. **Cloud & Local Media Storage:**
   - `Cloudinary` integration for cloud image hosting with fallback to local static file serving (`/uploads`).

3. **Layered Project Structure:**
   - `routers/` — Express route definitions (`/auth`, `/user`, `/message`).
   - `controllers/` — request parsing, validation checks, HTTP responses, and `Socket.IO` event triggers.
   - `services/` — database queries and business logic.
   - `middlewares/` — session authentication, `Joi` body validation, `Multer` file upload, and error handlers.

## Getting Started:

### Environment Variables (`.env`)

Create a `.env` file in the root directory:

```env
PORT=3000
FRONTEND_DOMAIN=http://localhost:3001
BACKEND_DOMAIN=http://localhost:3000

MONGODB_USER=your_mongodb_user
MONGODB_PASSWORD=your_mongodb_password
MONGODB_URL=your_cluster.mongodb.net
MONGODB_DB=messenger

ENABLE_CLOUDINARY=true
CLOUD_NAME=your_cloudinary_name
API_KEY=your_cloudinary_api_key
API_SECRET=your_cloudinary_api_secret
```

### Installation & Running

```bash
# Install dependencies
npm install

# Run in development mode (with Nodemon)
npm run dev

# Run in production mode
npm start
```

## Stages of development:

1. **API & Schema Design:**
   - Designed `Mongoose` schemas (`users`, `messages`, `notifications`, `sessions`) and RESTful API routes.
   - Built middleware for session authentication, `Joi` validation, `Multer` file uploads, and centralized error handling.

2. **Functionality & WebSocket Development:**
   - Implemented authentication flows, message CRUD operations, notification tracking, and `Socket.IO` real-time event broadcasting.
   - Added `Cloudinary` and local file storage handlers for user avatars.

3. **Testing & Deployment:**
   - Verified endpoints and real-time events via `Postman` and deployed the server on `Render`.

## Advantages of the server side:

- **Real-Time Responsiveness:** Instant message delivery, edits, deletions, and online status updates via `Socket.IO`.
- **Clean Layered Architecture:** Separation of routes, controllers, services, and validation schemas for easy maintenance.
- **Security:** `bcrypt` password hashing, `httpOnly` cookie sessions, `Joi` input validation, and `CORS` protection.
- **Flexible Storage:** Seamless switching between `Cloudinary` cloud storage and local uploads.

## Technologies used:

1. **Programming languages:**
   - `JavaScript (ES6+ Modules)`

2. **Frameworks and Libraries:**
   - `Node.js`
   - `Express.js`
   - `Socket.IO` (`WebSocket`)
   - `Mongoose`
   - `Joi` (schema validation)
   - `Multer` (file uploads)
   - `bcrypt`
   - `cookie-parser`, `cors`, `dotenv`, `http-errors`, `pino-http`

3. **Database & Cloud Storage:**
   - `MongoDB`
   - `Cloudinary`

4. **Development & Deployment:**
   - `Nodemon` & `ESLint`
   - `Postman`
   - `Git` & `GitHub`
   - `Render`

---

**Server Messenger** provides a fast, scalable, and secure back-end foundation for real-time messaging applications, combining RESTful endpoints with `Socket.IO` live events, `MongoDB` persistence, and `Cloudinary` media management.
