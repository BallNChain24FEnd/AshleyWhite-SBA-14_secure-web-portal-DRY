# SBA 14: Secure Web Portal — Testing Documentation

## Testing Environments

- Server: http://localhost:3020
- Database: MongoDB Atlas
- Database Name: secure_web_portal
- API Testing: Postman
- OAuth Testing: Google Chrome
- Additional Debugging: VS Code Terminal and curl

## Test Accounts

Two separate accounts were used to verify authentication and resource ownership.

| Account | Authentication Method | Purpose |
|---|---|---|
| User A | Local email and password | Bookmark owner |
| User B | GitHub OAuth | Non-owner authorization testing |

## Commit 1: Server and Database Connection

| Test | Description | Expected Result | Result |
|---|---|---|---|
| 1 | Server connection | 200 OK | Passed |

The Express server successfully connected to MongoDB Atlas and returned the welcome response.

## Commit 2: Local Authentication

| Test | Description | Expected Result | Result |
|---|---|---|---|
| 2 | Register User A | 201 Created | Passed |
| 3 | Duplicate email registration | 409 Conflict | Passed |
| 4 | Invalid password length | 400 Bad Request | Passed |
| 5 | Successful local login | 200 OK and JWT | Passed |
| 6 | Invalid password login | 401 Unauthorized | Passed |

## Commit 3: GitHub OAuth Authentication

| Test | Description | Expected Result | Result |
|---|---|---|---|
| 7 | First-time GitHub login | Successful authentication and JWT | Passed |
| 8 | GitHub user database verification | User document with GitHub ID | Passed |
| 9 | Returning GitHub user | Existing user authenticated without duplication | Passed |

## Commit 4: Secure Bookmark CRUD

| Test | Description | Account | Expected Result | Result |
|---|---|---|---|---|
| 10 | Create bookmark | User A | 201 Created | Passed |
| 11 | Get all bookmarks | User A | 200 OK | Passed |
| 12 | Get one bookmark | User A | 200 OK | Passed |
| 13 | Update bookmark | User A | 200 OK | Passed |
| 14 | Access without authentication | None | 401 Unauthorized | Passed |
| 15 | Access with invalid JWT | Invalid token | 401 Unauthorized | Passed |
| 16 | Retrieve User B's bookmarks | User B | 200 OK and empty array | Passed |
| 17 | Read another user's bookmark | User B | 403 Forbidden | Passed |
| 18 | Update another user's bookmark | User B | 403 Forbidden | Passed |
| 19 | Delete another user's bookmark | User B | 403 Forbidden | Passed |
| 20 | Delete owned bookmark | User A | 200 OK | Passed |

## Bookmark Test Data

The following bookmark was used for CRUD and ownership testing:

```json
{
    "title": "MDN Web Docs",
    "url": "https://developer.mozilla.org/",
    "description": "JavaScript and web development reference."
}
```

The bookmark was created by User A. User B was used to verify that a successfully authenticated user cannot access resources belonging to another account.

## Troubleshooting

### Expired JWT

During bookmark testing, an expired token initially returned a 401 Unauthorized response. A debugging statement was added to `utils/auth.js` to identify the verification error:

```javascript
console.log("JWT Verification Error:", error.message);
```

The terminal displayed:

```text
JWT Verification Error: jwt expired
```

A fresh JWT was generated using curl. Its issuance and expiration timestamps were inspected to confirm the two-hour validity period. This troubleshooting process verified that the authentication middleware correctly rejected expired tokens.

### Postman Interface

The Postman extension temporarily displayed a blank interface during testing. The remaining ownership tests were subsequently completed.

## Testing Summary

| Category | Tests Passed |
|---|---|
| Server and database connection | 1 |
| Local authentication | 5 |
| GitHub OAuth authentication | 3 |
| Secure bookmark CRUD and authorization | 11 |
| Total | 20 |
