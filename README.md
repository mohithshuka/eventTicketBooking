# Event Ticket Booking System

A simple Node.js event ticket booking application with the backend and frontend separated.

## Project structure

```text
event-ticket-booking/
├── server.js
├── db.json          # Created automatically when data is saved
└── public/
    └── index.html
```

## Requirements

- Node.js installed
- No npm packages are required; the backend uses Node.js built-in modules.
- Tailwind CSS is loaded from its CDN, so the browser needs internet access for styling.

## Run

Open a terminal in this project folder and run:

```bash
node server.js
```

Then open:

```text
http://localhost:3000
```

The server creates `db.json` automatically when a user, event, or booking is saved.

## Important security note

This is an educational/demo project. The original role-selection behavior is retained so you can test the admin interface, but it is not safe for a real deployment: users can register as admins, the token is only Base64-encoded (not signed), and SHA-256 is not suitable for password storage. Before deploying, force public registrations to the `user` role, provision admins privately, use signed sessions/JWTs, and hash passwords with bcrypt or Argon2.
