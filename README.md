Role-Based Access Control (RBAC) with JWT (Node + Express, no database)

Features:
- Hardcoded users with roles (Admin, User, Moderator)
- POST /login -> returns JWT for valid credentials
- GET /admin-dashboard -> protected, Admin role required
- GET /moderator-panel -> protected, Moderator or Admin required
- GET /user-profile -> protected, any authenticated user

How to run:
1. cd backend
2. npm install
3. node server.js
4. Use /login to obtain a token, then call protected routes with Authorization: Bearer <token>

Demo users (username / password / role):
- adminUser / admin123 / Admin
- modUser   / mod123   / Moderator
- normalUser/ user123  / User
