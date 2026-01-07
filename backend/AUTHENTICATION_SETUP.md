# Authentication Setup Complete

Phase 2 and Phase 3 have been completed. Your backend now has JWT authentication and all routes are protected.

## What Was Added

### Phase 2: Backend Authentication Setup

1. **Installed Dependencies**
   - `jsonwebtoken` - JWT token generation/verification
   - `bcrypt` - Password hashing

2. **Created Utilities**
   - `src/utils/password.js` - Password hashing and verification
   - `src/utils/jwt.js` - JWT token generation, verification, and header extraction

3. **Created Middleware**
   - `src/middleware/auth.js` - Authentication middleware that:
     - Verifies JWT tokens
     - Attaches user to `req.user`
     - Provides optional authentication for public routes

4. **Created Auth Controller**
   - `src/controllers/authController.js` with:
     - `POST /api/auth/signup` - User registration
     - `POST /api/auth/signin` - User login
     - `GET /api/auth/me` - Get current user (protected)

### Phase 3: Updated Existing Code

1. **Updated Routes** (`src/routes/index.js`)
   - Added authentication routes
   - Protected routes with `authenticate` middleware:
     - `POST /api/jobs` - Requires auth
     - `POST /api/profiles` - Requires auth
     - `GET /api/profiles/me` - Requires auth (new)
     - `PUT /api/profiles/me` - Requires auth (new)
     - `POST /api/analyze` - Requires auth
     - `GET /api/analyze` - Requires auth (new - get user's analyses)
   - Public routes:
     - `GET /api/health` - Public
     - `GET /api/skills` - Public
     - `POST /api/auth/signup` - Public
     - `POST /api/auth/signin` - Public

2. **Updated Analysis Controller**
   - `runAnalysis` now uses authenticated user's profile
   - Creates/finds user profile linked to authenticated user
   - Links analyses to `user_id`
   - Added `getUserAnalyses` to fetch all analyses for a user

3. **Updated Profile Controller**
   - `createProfile` now creates/updates profile for authenticated user
   - Added `getProfile` to get current user's profile
   - Added `updateProfile` to update current user's skills

## Environment Variables

Add to your `backend/.env` file:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/job_skill_gap_analyzer
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
PORT=3000
```

**Important:** Change `JWT_SECRET` to a strong, random string in production!

## API Endpoints

### Public Endpoints

- `POST /api/auth/signup` - Register new user
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }
  ```
  Returns: `{ user: {...}, token: "..." }`

- `POST /api/auth/signin` - Login
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
  Returns: `{ user: {...}, token: "..." }`

- `GET /api/skills` - Get all skills (public)

### Protected Endpoints (Require JWT Token)

All protected endpoints require the `Authorization` header:
```
Authorization: Bearer <jwt_token>
```

- `GET /api/auth/me` - Get current user
- `POST /api/jobs` - Create job posting
- `POST /api/profiles` - Create/update profile
- `GET /api/profiles/me` - Get current user's profile
- `PUT /api/profiles/me` - Update current user's profile
- `POST /api/analyze` - Run analysis
- `GET /api/analyze` - Get all analyses for current user

## Next Steps

1. **Set up database** (if not done):
   ```bash
   npm run db:setup
   npm run db:seed
   ```

2. **Add JWT_SECRET to .env**:
   Generate a strong secret key and add it to your `.env` file.

3. **Update Frontend** (Phase 4):
   - Update SignIn/SignUp components to call real auth endpoints
   - Store JWT token in localStorage
   - Add token to API requests
   - Update AuthContext to use real authentication

## Testing

You can test the authentication endpoints using curl or Postman:

```bash
# Sign up
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","firstName":"Test","lastName":"User"}'

# Sign in
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Use token for protected route
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <your_token_here>"
```

## Security Notes

- Passwords are hashed with bcrypt (12 salt rounds)
- JWT tokens expire after 7 days (configurable)
- All protected routes verify tokens
- User data is validated before database operations
- Email addresses are normalized (lowercase, trimmed)

