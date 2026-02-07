# API Testing Guide

This guide will walk you through testing all the API endpoints.

## Prerequisites

- The API server is running on `http://localhost:3000`
- You have a tool like Postman, Insomnia, or curl installed
- (Optional) Import the `Blog_API.postman_collection.json` file into Postman

## Test Flow

### 1. Health Check

Verify the server is running:

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running"
}
```

### 2. Register a User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

Save the `token` from the response - you'll need it for authenticated requests.

### 3. Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 4. Create a Draft Post

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "My First Draft",
    "content": "This is a draft post that only I can see.",
    "status": "draft",
    "tags": ["personal", "draft"]
  }'
```

### 5. Create a Published Post

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Introduction to Node.js",
    "content": "Node.js is a JavaScript runtime built on Chrome V8 engine. It allows developers to use JavaScript for server-side programming.",
    "status": "published",
    "tags": ["nodejs", "javascript", "backend"]
  }'
```

Save the `_id` and `slug` from the response.

### 6. Get All Posts (Public)

Without authentication - should only see published posts:

```bash
curl http://localhost:3000/api/posts
```

With authentication - should see your published posts AND your drafts:

```bash
curl http://localhost:3000/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 7. Get Posts with Filters

Search for posts:
```bash
curl "http://localhost:3000/api/posts?search=node"
```

Filter by tag:
```bash
curl "http://localhost:3000/api/posts?tag=javascript"
```

Get only drafts (requires authentication):
```bash
curl "http://localhost:3000/api/posts?status=draft" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Pagination:
```bash
curl "http://localhost:3000/api/posts?page=1&limit=5"
```

Combine filters:
```bash
curl "http://localhost:3000/api/posts?search=node&tag=javascript&page=1&limit=10"
```

### 8. Get a Single Post by Slug

```bash
curl http://localhost:3000/api/posts/introduction-to-nodejs
```

### 9. Update a Post

Update the post title and change status (requires authentication, must be the author):

```bash
curl -X PUT http://localhost:3000/api/posts/POST_ID_HERE \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Complete Guide to Node.js",
    "status": "published"
  }'
```

### 10. Delete a Post

Soft delete a post (requires authentication, must be the author):

```bash
curl -X DELETE http://localhost:3000/api/posts/POST_ID_HERE \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Testing Authorization

### Test 1: Create Post Without Token
Should return 401 Unauthorized:

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Post",
    "content": "This should fail"
  }'
```

### Test 2: Update Someone Else's Post
Register a second user, try to update the first user's post.
Should return 403 Forbidden.

### Test 3: Access Draft Post as Anonymous User
Create a draft post while authenticated, then try to access it without a token.
Should return 404 Not Found.

## Testing Validation

### Test 1: Missing Required Fields
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User"
  }'
```

Should return 400 with validation errors.

### Test 2: Invalid Email
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "invalid-email",
    "password": "password123"
  }'
```

Should return 400 with email validation error.

### Test 3: Short Password
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "12345"
  }'
```

Should return 400 with password length error.

## Expected Behavior Summary

✅ **Public Access**
- GET /api/posts - See only published posts
- GET /api/posts/:slug - See published posts only

✅ **Authenticated Access**
- GET /api/posts - See published posts + own drafts
- GET /api/posts/:slug - See published posts + own drafts
- POST /api/posts - Create posts
- PUT /api/posts/:id - Update own posts only
- DELETE /api/posts/:id - Delete own posts only

✅ **Security**
- Passwords are hashed (never returned in responses)
- JWT tokens expire after 30 days
- Authorization checks on protected routes
- Owner-based access control

✅ **Data Integrity**
- Unique email addresses
- Unique slugs (auto-generated with conflict resolution)
- Soft deletes preserve data
- Timestamps automatically managed

## Common Issues

**Problem**: "MongoServerError: connect ECONNREFUSED"
**Solution**: Make sure MongoDB is running

**Problem**: "JsonWebTokenError: invalid token"
**Solution**: Check that you're using the correct token from login/register

**Problem**: 404 on draft post
**Solution**: Draft posts are only visible to their authors

**Problem**: 403 on update/delete
**Solution**: You can only modify your own posts

## Using Postman Collection

1. Import `Blog_API.postman_collection.json` into Postman
2. Set the `base_url` variable to `http://localhost:3000`
3. Register or login, then copy the token
4. Set the `token` variable in Postman
5. All authenticated requests will now work automatically