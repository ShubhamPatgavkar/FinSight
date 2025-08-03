# FinSight API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## 🔐 Authentication Endpoints

### Register User
**POST** `/auth/register`

Creates a new user account.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "password123"
}
```

**Validation Rules:**
- `firstName`: Required, minimum 2 characters
- `lastName`: Required, minimum 2 characters
- `email`: Required, valid email format
- `password`: Required, minimum 6 characters

**Response (201):**
```json
{
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "avatar": "https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg",
    "role": "user",
    "isActive": true,
    "preferences": {
      "theme": "dark",
      "currency": "USD",
      "notifications": {
        "email": true,
        "push": true
      }
    },
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Responses:**
```json
// 400 - Validation Error
{
  "errors": [
    {
      "msg": "First name must be at least 2 characters",
      "param": "firstName",
      "location": "body"
    }
  ]
}

// 400 - User Already Exists
{
  "message": "User already exists with this email"
}
```

---

### Login User
**POST** `/auth/login`

Authenticates a user and returns a JWT token.

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "avatar": "https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg",
    "role": "user",
    "isActive": true,
    "lastLogin": "2024-01-15T10:30:00.000Z",
    "preferences": {
      "theme": "dark",
      "currency": "USD",
      "notifications": {
        "email": true,
        "push": true
      }
    }
  }
}
```

**Error Responses:**
```json
// 401 - Invalid Credentials
{
  "message": "Invalid credentials"
}

// 401 - Account Deactivated
{
  "message": "Account is deactivated"
}
```

---

### Get Current User
**GET** `/auth/me`

Returns the current authenticated user's information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "avatar": "https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg",
    "role": "user",
    "isActive": true,
    "lastLogin": "2024-01-15T10:30:00.000Z",
    "preferences": {
      "theme": "dark",
      "currency": "USD",
      "notifications": {
        "email": true,
        "push": true
      }
    }
  }
}
```

---

### Refresh Token
**POST** `/auth/refresh`

Refreshes the JWT token for the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com"
  }
}
```

---

## 💳 Transaction Endpoints

### Get All Transactions
**GET** `/transactions`

Retrieves all transactions for the authenticated user with optional filtering.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `category` (optional): Filter by category
- `type` (optional): Filter by type (`income` or `expense`)
- `status` (optional): Filter by status (`Paid`, `Pending`, `Failed`)
- `startDate` (optional): Start date filter (ISO 8601 format)
- `endDate` (optional): End date filter (ISO 8601 format)
- `search` (optional): Search in description and category

**Example Request:**
```
GET /transactions?page=1&limit=10&category=Software&type=expense&status=Paid&startDate=2024-01-01&endDate=2024-01-31&search=license
```

**Response (200):**
```json
{
  "transactions": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": {
        "_id": "507f1f77bcf86cd799439012",
        "firstName": "John",
        "lastName": "Doe",
        "avatar": "https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg"
      },
      "type": "expense",
      "category": "Software",
      "amount": 299.99,
      "description": "Annual software license",
      "status": "Paid",
      "date": "2024-01-15T10:30:00.000Z",
      "tags": ["business", "software"],
      "attachments": [],
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "current": 1,
    "pages": 5,
    "total": 50
  }
}
```

---

### Create Transaction
**POST** `/transactions`

Creates a new transaction for the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "type": "expense",
  "category": "Software",
  "amount": 299.99,
  "description": "Annual software license",
  "date": "2024-01-15T10:30:00.000Z",
  "status": "Paid",
  "tags": ["business", "software"]
}
```

**Validation Rules:**
- `type`: Required, must be `income` or `expense`
- `category`: Required, must be one of the predefined categories
- `amount`: Required, must be greater than 0
- `description`: Required, minimum 1 character
- `date`: Optional, defaults to current date
- `status`: Optional, defaults to `Paid`

**Available Categories:**
- Software
- Marketing
- Consulting
- Office Supplies
- Utilities
- Sales
- Investment
- Freelance
- Salary
- Other

**Response (201):**
```json
{
  "message": "Transaction created successfully",
  "transaction": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": {
      "_id": "507f1f77bcf86cd799439012",
      "firstName": "John",
      "lastName": "Doe",
      "avatar": "https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg"
    },
    "type": "expense",
    "category": "Software",
    "amount": 299.99,
    "description": "Annual software license",
    "status": "Paid",
    "date": "2024-01-15T10:30:00.000Z",
    "tags": ["business", "software"],
    "attachments": [],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### Update Transaction
**PUT** `/transactions/:id`

Updates an existing transaction for the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters:**
- `id`: Transaction ID

**Request Body:**
```json
{
  "type": "income",
  "category": "Sales",
  "amount": 1500.00,
  "description": "Product sales revenue",
  "status": "Paid"
}
```

**Response (200):**
```json
{
  "message": "Transaction updated successfully",
  "transaction": {
    "_id": "507f1f77bcf86cd799439011",
    "userId": {
      "_id": "507f1f77bcf86cd799439012",
      "firstName": "John",
      "lastName": "Doe",
      "avatar": "https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg"
    },
    "type": "income",
    "category": "Sales",
    "amount": 1500.00,
    "description": "Product sales revenue",
    "status": "Paid",
    "date": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

**Error Response:**
```json
// 404 - Transaction Not Found
{
  "message": "Transaction not found"
}
```

---

### Delete Transaction
**DELETE** `/transactions/:id`

Deletes a transaction for the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `id`: Transaction ID

**Response (200):**
```json
{
  "message": "Transaction deleted successfully"
}
```

**Error Response:**
```json
// 404 - Transaction Not Found
{
  "message": "Transaction not found"
}
```

---

## 📊 Dashboard Endpoints

### Get Dashboard Summary
**GET** `/dashboard/summary`

Returns dashboard summary data including metrics and chart data.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "summary": {
    "totalRevenue": 285000,
    "totalExpenses": 175000,
    "netProfit": 110000,
    "totalTransactions": 1250
  },
  "chartData": [
    {
      "month": "Jan",
      "revenue": 12000,
      "expenses": 8000
    },
    {
      "month": "Feb",
      "revenue": 15000,
      "expenses": 9500
    }
  ],
  "categoryData": [
    {
      "name": "Software",
      "value": 15000,
      "color": "#3B82F6"
    },
    {
      "name": "Marketing",
      "value": 12000,
      "color": "#8B5CF6"
    }
  ]
}
```

---

### Get Recent Transactions
**GET** `/dashboard/recent-transactions`

Returns the 5 most recent transactions for the dashboard.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "transactions": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": {
        "_id": "507f1f77bcf86cd799439012",
        "firstName": "John",
        "lastName": "Doe",
        "avatar": "https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg"
      },
      "type": "expense",
      "category": "Software",
      "amount": 299.99,
      "description": "Annual software license",
      "status": "Paid",
      "date": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

---

## 👤 User Management Endpoints

### Update User Profile
**PUT** `/users/profile`

Updates the authenticated user's profile information.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "avatar": "https://example.com/new-avatar.jpg",
  "preferences": {
    "theme": "light",
    "currency": "EUR",
    "notifications": {
      "email": false,
      "push": true
    }
  }
}
```

**Response (200):**
```json
{
  "message": "Profile updated successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Smith",
    "email": "john.doe@example.com",
    "avatar": "https://example.com/new-avatar.jpg",
    "preferences": {
      "theme": "light",
      "currency": "EUR",
      "notifications": {
        "email": false,
        "push": true
      }
    },
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

---

### Get All Users (Admin Only)
**GET** `/users`

Returns a paginated list of all users. Requires admin role.

**Headers:**
```
Authorization: Bearer <admin-token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search in firstName, lastName, or email

**Response (200):**
```json
{
  "users": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "avatar": "https://images.pexels.com/photos/2381069/pexels-photo-2381069.jpeg",
      "role": "user",
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "current": 1,
    "pages": 10,
    "total": 100
  }
}
```

**Error Response:**
```json
// 403 - Admin Access Required
{
  "message": "Admin access required"
}
```

---

## 🔧 Utility Endpoints

### Health Check
**GET** `/health`

Returns the API health status.

**Response (200):**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## 🚨 Error Responses

### Common HTTP Status Codes

**400 - Bad Request**
```json
{
  "message": "Invalid request data",
  "errors": [
    {
      "msg": "Amount must be greater than 0",
      "param": "amount",
      "location": "body"
    }
  ]
}
```

**401 - Unauthorized**
```json
{
  "message": "No token provided"
}
```

**403 - Forbidden**
```json
{
  "message": "Admin access required"
}
```

**404 - Not Found**
```json
{
  "message": "Resource not found"
}
```

**429 - Too Many Requests**
```json
{
  "message": "Too many requests, please try again later"
}
```

**500 - Internal Server Error**
```json
{
  "message": "Something went wrong!",
  "error": "Detailed error message (development only)"
}
```

---

## 🔒 Security Features

### Rate Limiting
- **Window**: 15 minutes
- **Max Requests**: 100 per IP address
- **Headers**: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

### CORS Configuration
- **Development**: `http://localhost:5173`
- **Production**: Configure with your domain
- **Credentials**: Enabled

### Security Headers
- **Helmet.js**: Enabled for security headers
- **Content Security Policy**: Configured
- **XSS Protection**: Enabled

### Data Validation
- **Input Sanitization**: All inputs are validated and sanitized
- **SQL Injection Protection**: MongoDB with Mongoose ODM
- **XSS Prevention**: Input validation and output encoding

---

## 📝 Request/Response Examples

### Complete Transaction Creation Flow

**1. Register User**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "password": "password123"
  }'
```

**2. Create Transaction**
```bash
curl -X POST http://localhost:5000/api/transactions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "type": "expense",
    "category": "Software",
    "amount": 299.99,
    "description": "Annual software license",
    "status": "Paid"
  }'
```

**3. Get Dashboard Data**
```bash
curl -X GET http://localhost:5000/api/dashboard/summary \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🔄 Pagination

All paginated endpoints follow this structure:

**Request:**
```
GET /endpoint?page=2&limit=20
```

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "current": 2,
    "pages": 10,
    "total": 200
  }
}
```

---

## 📅 Date Formats

All dates use ISO 8601 format:
- **Input**: `2024-01-15T10:30:00.000Z`
- **Output**: `2024-01-15T10:30:00.000Z`

---

## 🌐 Environment Variables

Required environment variables for the API:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/finsight
MONGODB_URI_PROD=mongodb+srv://username:password@cluster.mongodb.net/finsight

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# Server
PORT=5000
NODE_ENV=development
```

---

This documentation covers all available endpoints in the FinSight API. For additional support or questions, please refer to the main README file or contact the development team.