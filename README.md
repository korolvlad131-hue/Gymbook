# Gymbook

Gymbook is a mobile application for gym class booking,
training schedule management, and personal workout progress tracking.

The application uses a client-server architecture with a cloud-hosted
backend and a PostgreSQL database.

## Features

- View gym classes and training schedules.
- Book training sessions.
- Create, edit, and delete personal workout results.
- Google Sign-In authentication.
- User-specific access to personal data.
- Portrait and landscape layout support.
- HTTPS communication.
- Standalone Android application.

## Technology Stack

|    Component    |             Technologies               |
| ---             | ---                                    |
| Frontend        | React, React Native, TypeScript, Expo  |
| Backend         | Node.js, Express.js, TypeScript        |
| Database        | PostgreSQL, Prisma ORM                 |
| Authentication  | Google Sign-In, OAuth 2.0, SecureStore |
| Testing         | Jest, ts-jest                          |
| Static Analysis | ESLint                                 |
| Cloud Hosting   | Render, Neon                           |
| Android Build   | Expo EAS Build                         |
| Version Control | Git, GitHub                            |

## Architecture

```text
Android Application (React Native / Expo)
                  |
            HTTPS REST API
                  |
        Backend (Node.js / Express)
                Render
                  |
              Prisma ORM
                  |
            PostgreSQL (Neon)
```

## Project Structure

```text
Gym-app/
├── interface/    # Mobile application
├── server/       # Backend and database configuration
├── tests/        # Automated tests
├── package.json
└── README.md
```

## Installation and Running

### Android Application

[Download Android APK](https://expo.dev/accounts/korolvlad/projects/interface/builds/240a7a64-8f5d-4050-be47-8ba6dabbe4fc)

Download and install the APK on an Android device.
An internet connection is required.

The application runs independently of the local development environment.

### Development Mode

Requirements:
- Node.js 24.21.0
- npm
- Git

Install project dependencies from the root directory:

```bash
npm ci
npm --prefix interface ci
npm --prefix server ci
npm --prefix tests ci
```

Configure `interface/.env`:

```env
EXPO_PUBLIC_AUTH_API_URL=https://gymbook-api-91f2.onrender.com/api
```

Start the frontend:

```bash
cd interface
npx expo start --dev-client --lan
```

A compatible Android development build is required.

For independent backend development, configure `server/.env`
with your own database connection and Google OAuth credentials.
A compatible PostgreSQL schema is required.

Start the local backend from the `server/` directory:

```bash
npm run dev
```

The mobile client requires an HTTPS API address.

## Security

- Google authentication and server-side session management.
- Session token hashing and expiration.
- Secure local token storage.
- Server-side authorization.
- Resource ownership verification.
- Input validation and centralized error handling.
- HTTPS communication.
- Environment variables for confidential configuration.

## Testing

Run automated tests from the project root:

```bash
npm --prefix tests test -- --coverage --runInBand
```

Run static code analysis:

```bash
npm run lint
```

### Test Results

| Metric             | Result       |
| ---                | ---          |
| Test Suites        | 7/7 passed   |
| Automated Tests    | 56/56 passed |
| Statement Coverage | 69.58%       |
| Branch Coverage    | 73.19%       |
| Function Coverage  | 58.69%       |
| Line Coverage      | 67.53%       |
| ESLint             | Passed       |

Coverage applies to the source files included in the Jest configuration.

The application was also manually tested on a physical Android device.

## Deployment

- Backend: Render.
- Database: Neon PostgreSQL.
- Mobile Application: Expo EAS Build.
- Android Version: 1.0.0.

API URL:

https://gymbook-api-91f2.onrender.com/api

### Known Limitations

- An internet connection is required.
- Free hosting may introduce cold-start delays.
- Offline error messages require further improvement.
- Automated test coverage is not comprehensive.
- Stress testing, structured logging, and Docker containerization
  have not been implemented.

## Author

**Vlad Korol**

GitHub: [korolvlad131-hue](https://github.com/korolvlad131-hue)

Educational Software Development Project.