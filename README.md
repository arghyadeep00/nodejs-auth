
# NODE JS Authentication system

Node js Authentication api system with access token and refresh token.



# 🔐 Authentication API

This module provides authentication functionality including user registration, login, email verification, token refresh, and logout.

---

## 📌 Base URL

```
/api/auth
```

---

# 📖 API Endpoints

## 1️⃣ Register User

**Endpoint**

```
POST /api/auth/register
```

**Description**

Create a new user account.

**Request Body**

```json
{
  "username": "arghya00",
  "email": "arghyadeepshee00@gmail.com",
  "password": "123456"
}
```

**Response**

```json
{ 
"success": true,
    "message": "User register successfully",
    "user": {
        "username": "arghya00",
        "email": "arghyadeepshee00@gmail.com",
        "verified": true
    }
}
```

---

## 2️⃣ Login User

**Endpoint**

```
POST /api/auth/login
```

**Description**

Authenticate user and generate access & refresh tokens.

**Request Body**

```json
{
  "email": "arghyadeepshee00@gmail.com",
  "password": "123456"
}
```

**Response**

```json
{ 
 "message": "Logged in successfully",
    "user": {
        "username": "arghya00",
        "email": "arghyadeepshee00@gmail.com"
    },
    "accessToken": "eyJhbGciOeyJpZCI6I........."
}
```

---

## 3️⃣ Get Current User

**Endpoint**

```
GET /api/auth/get-me
```

**Description**

Returns information about the currently authenticated user.

**Headers**

```
Authorization: Bearer <accessToken>
```

**Response**

```json
{
   "success": true,
    "message": "User fetch success",
    "user": {
        "username": "arghya00",
        "email": "arghyadeepshee00@gmail.com"
    }
}
```

---

## 4️⃣ Refresh Token

**Endpoint**

```
GET /api/auth/refresh-token
```

**Description**

Generate a new access token using refresh token.

**Response**

```json
{
  "message": "Access token refresh successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR............."
}
```

---

## 5️⃣ Logout

**Endpoint**

```
GET /api/auth/logout
```

**Description**

Logout from current session.

**Response**

```json
{
   "success": true,
   "message": "Logout successfully"
}
```

---

## 6️⃣ Logout All Devices

**Endpoint**

```
GET /api/auth/logout-all
```

**Description**

Logout user from all active sessions/devices.

**Response**

```json
{
    "success": true,
    "message": "Logged out from all devices successfully",
}
```

---

## 7️⃣ Verify Email

**Endpoint**

```
POST /api/auth/verify-email
```

**Description**

Verify user email using verification code.

**Request Body**

```json
{
  "email": "arghyadeepshee00@gmail.com",
  "verificationCode": "123456"
}
```

**Response**

```json
{
  "success": true,
  "message": "OTP verified",
}
```

---

# 🔄 Authentication Flow

1. User registers an account.
2. User logs in and receives **Access Token + Refresh Token**.
3. Access token is used to access protected routes.
4. When access token expires, refresh token generates a new access token.
5. User can logout from the current device or all devices.
6. Bcrypt for password hashing.

---

# 🛠️ Tech Stack

- Node.js
- Express.js
- MongoDB
- JWT Authentication
- Cookies for Refresh Token
- Bcrypt 

---

# 📁 Project Structure

```
src
├── config/          # Application configuration (DB, env config)
│   ├── config.js
│   └── database.js
│
├── controllers/     # Business logic
│   └── auth.controller.js
│
├── model/           # Database models
│   ├── otp.model.js
│   ├── session.model.js
│   └── user.model.js
│
├── routes/          # API routes
│   └── auth.route.js
│
├── services/        # External services (email etc.)
│   └── email.service.js
│
├── utils/           # Helper functions
│   ├── generateOtp.js
│   └── otpFormat.js
│
├── app.js           # Express app setup
└── server.js        # Server entry point
```

---

# 👨‍💻 Author

**Arghyadeep Shee**  
MERN Stack Developer

