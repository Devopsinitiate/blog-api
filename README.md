# Blog REST API

A production-minded Blog REST API demonstrating backend fundamentals: authentication, data modeling, relationships, filtering, and clean API design.

## Features

- **User Authentication**: JWT-based authentication with secure password hashing
- **Blog Post Management**: Create, read, update, and soft-delete blog posts
- **Authorization**: Owner-based access control for post operations
- **Rich Filtering**: Search, tag filtering, author filtering, and status filtering
- **Pagination**: Database-level pagination for performance
- **Draft System**: Posts can be drafts (private) or published (public)
- **Soft Deletes**: Data preservation and auditability
- **Clean Architecture**: Layered structure with clear separation of concerns

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **ODM**: Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Security**: bcryptjs for password hashing

## Project Structure

```
blog-api/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── models/
│   │   ├── User.js              # User schema
│   │   └── Post.js              # Post schema
│   ├── controllers/
│   │   ├── authController.js    # Auth request handlers
│   │   └── postController.js    # Post request handlers
│   ├── services/
│   │   ├── authService.js       # Auth business logic
│   │   └── postService.js       # Post business logic
│   ├── middlewares/
│   │   ├── auth.js              # Authentication middleware
│   │   ├── validate.js          # Validation middleware
│   │   └── errorHandler.js      # Error handling
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   └── postRoutes.js        # Post endpoints
│   ├── utils/
│   │   ├── jwt.js               # JWT utilities
│   │   └── pagination.js        # Pagination helpers
│   ├── app.js                   # Express app setup
│   └── server.js                # Server entry point
├── .env.example                 # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd blog-api
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure your `.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/blog-api
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=3000
NODE_ENV=development
```

5. Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Authentication

#### Register a new user
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "..."
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Blog Posts

#### Create a post (authenticated)
```http
POST /api/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "My First Blog Post",
  "content": "This is the content of my blog post.",
  "status": "published",
  "tags": ["tech", "javascript"]
}
```

#### Get all posts
```http
GET /api/posts?page=1&limit=10&search=javascript&tag=tech&status=published
```

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `search` - Search in title or content
- `tag` - Filter by tag
- `author` - Filter by author ID
- `status` - Filter by status (draft/published) - requires authentication for drafts

**Response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

#### Get a single post by slug
```http
GET /api/posts/my-first-blog-post
```

#### Update a post (authenticated, author only)
```http
PUT /api/posts/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Title",
  "status": "published"
}
```

#### Delete a post (authenticated, author only)
```http
DELETE /api/posts/:id
Authorization: Bearer <token>
```

## Data Models

### User
```javascript
{
  name: String,
  email: String (unique, indexed),
  password: String (hashed),
  createdAt: Date
}
```

### Post
```javascript
{
  title: String,
  slug: String (unique, auto-generated),
  content: String,
  author: ObjectId (ref: User),
  status: String (draft|published),
  tags: [String],
  createdAt: Date,
  updatedAt: Date,
  deletedAt: Date (soft delete)
}
```

## Authorization Rules

- **Public endpoints**: GET /api/posts (published posts only)
- **Authenticated endpoints**: POST /api/posts
- **Owner-only operations**: PUT /api/posts/:id, DELETE /api/posts/:id
- **Draft visibility**: Drafts are only visible to their authors

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": [...]  // Optional validation errors
}
```

**HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Input Validation**: express-validator for all inputs
- **Authorization**: Owner-based access control
- **Soft Deletes**: Data preservation
- **Environment Variables**: Sensitive data protection

## Development

### Run in development mode:
```bash
npm run dev
```

### Run in production mode:
```bash
npm start
```

## What This Demonstrates

✅ Clean REST API design  
✅ Proper authentication and authorization  
✅ Data modeling with relationships  
✅ Scalable filtering and pagination  
✅ Input validation and error handling  
✅ Layered architecture (routes → controllers → services → models)  
✅ Security best practices  
✅ Production-ready structure  

## Design Decisions

1. **Layered Architecture**: Clear separation between routes, controllers, services, and models for maintainability
2. **JWT Authentication**: Stateless authentication suitable for APIs
3. **Soft Deletes**: Preserves data for audit trails and recovery
4. **Slug Generation**: SEO-friendly URLs with automatic uniqueness handling
5. **Optional Authentication**: Some endpoints work better with optional auth (e.g., showing drafts to authors)
6. **Database-level Pagination**: Performance optimization for large datasets
7. **Composable Filters**: Multiple query parameters can be combined
8. **Consistent Error Format**: Predictable API behavior

## License

MIT

---

**Built with clarity, correctness, and maintainability in mind.**
