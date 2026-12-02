
# SBA 14: Secure Web Portal

## Project Description

The Secure Web Portal is a RESTful API developed for Innovate Inc. that allows users to securely register, authenticate, and manage private bookmarks. The application supports traditional email and password authentication as well as third-party authentication through GitHub OAuth.

The project demonstrates authentication, authorization, secure resource management, and the DRY (Don't Repeat Yourself) principle using Node.js, Express, MongoDB, and Mongoose.

## Features

- Secure user registration and login using bcrypt password hashing and JSON Web Tokens (JWT).
- GitHub OAuth authentication with state validation, verified email retrieval, and secure account-linking functionality.
- Protected bookmark CRUD operations with ownership-based authorization.
- Reusable middleware, modular routing, input validation, and secure environment variable management.

## Technologies Used

- JavaScript (ES Modules)
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- bcrypt
- jsonwebtoken
- Passport.js
- passport-github2
- express-session
- dotenv
- Postman
- Git and GitHub

## Installation and Setup

### 1. Clone the repository

`git clone https://github.com/BallNChain24FEnd/AshleyWhite-SBA-14_secure-web-portal-DRY.git
cd AshleyWhite-SBA-14_secure-web-portal-DRY`

### 2. Install dependencies

`npm install`

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
PORT=3020
MONGO_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_SECRET_KEY
GITHUB_CLIENT_ID=YOUR_GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET=YOUR_GITHUB_CLIENT_SECRET
GITHUB_CALLBACK_URL=http://localhost:3020/api/users/auth/github/callback
```

A MongoDB Atlas database and a GitHub OAuth application are required. Configure the GitHub OAuth application with the following URLs:

- Homepage URL: http://localhost:3020
- Authorization callback URL: http://localhost:3020/api/users/auth/github/callback

The `.env` file is excluded from version control to protect sensitive credentials.

### 4. Start the server

`npm start`

The server runs at:

http://localhost:3020


## Authentication and Authorization

Local users authenticate using their email and password. Passwords are hashed with bcrypt before being stored in MongoDB.

GitHub users authenticate through Passport.js and the GitHub OAuth strategy. Verified GitHub email addresses are retrieved to support account identification. Existing local accounts require password confirmation before linking to GitHub.

Both authentication methods use the same JWT signing utility. Tokens expire after two hours and must be included in protected requests using the Authorization header.

`Authorization: Bearer YOUR_JWT`

Authentication verifies the identity of the user, while authorization determines whether that user has permission to access a particular resource.

Bookmark ownership is assigned using the authenticated user's ID. Users cannot read, update, or delete bookmarks belonging to another user.

## DRY Implementation

The application follows the DRY principle by organizing reusable functionality into separate modules.

- The `signToken()` function generates JWTs for both local and GitHub authentication.
- The `authMiddleware` function protects all bookmark routes at the router level.
- The `checkOwnership` middleware centralizes authorization for individual bookmark operations.
- Mongoose models centralize database structure and validation.
- The `isCorrectPassword()` method provides reusable password verification.

This modular approach reduces repeated code and improves maintainability, readability, and consistency.

## Testing

See [TESTING.md](TESTING.md) for detailed test results and testing limitations.

## Resources

- Per Scholas Module 12: Node.js and Express
- Per Scholas Module 13: MongoDB and Mongoose
- Per Scholas Module 14: Authentication and Authorization
- Lab 14.1: Basic Login System
- Lab 14.2: Secure Record Storage
- Lab 14.3: OAuth Integration
- [Express Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [Passport.js Documentation](https://www.passportjs.org/)
- [GitHub OAuth Documentation](https://docs.github.com/en/apps/oauth-apps)
- [JSON Web Token Documentation](https://jwt.io/)
- [Postman Documentation](https://learning.postman.com/docs/)

## Reflection

This assessment strengthened my understanding of the relationship between authentication, authorization, and secure database management. Integrating local authentication and GitHub OAuth demonstrated how different authentication methods can share the same JWT-based security system.

Implementing reusable middleware helped me understand the importance of the DRY principle when protecting multiple API endpoints. Ownership verification also demonstrated why successful authentication alone is not enough to protect private user resources.

Troubleshooting expired JWTs reinforced the importance of token expiration, debugging, and carefully verifying authentication credentials during API testing.

Overall, this project allowed me to combine concepts from Modules 12, 13, and 14 into a modular and secure backend application.

