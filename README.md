# Perla — the ocean tears

> Chaotic tasks are the vast ocean. The stress and hard work are the tears. Once organised and completed, they crystallise into a **Perla** (a pearl): a finished goal or an achieved wish.

Perla is a full-stack personal **task and wish manager**. Users create an account, keep a wishlist and a task list, and track their progress on a personal dashboard.

---

## Features

- **Authentication** — register with first name, last name, gender, date of birth, email, a unique username and a password (entered twice); log in with **email or username**; log out from any page
- **Profile and dashboard** — profile picture, cover image and editable bio, plus live counts of total, done and pending wishes and tasks
- **Wishlist** — add, edit, delete and complete wishes
- **Task list** — add, edit, delete and complete tasks, each with an optional deadline (green = upcoming, yellow = due within 24 hours, red = overdue)
- **Row highlighting** — five colours on both lists: pink, yellow, light green, sky blue and lavender
- **Themes** — _The Surface_ (light) and _The Deep_ (dark), remembered across all pages
- **Settings** — change username, change password, download your data as JSON, delete your account

---

## Tech Stack

| Layer          | Technology                        |
| -------------- | --------------------------------- |
| Frontend       | HTML, CSS, vanilla JavaScript     |
| Backend        | Node.js, Express.js               |
| Database       | SQLite through Prisma ORM (v5.22) |
| Authentication | JSON Web Tokens (JWT), bcryptjs   |
| File uploads   | Multer                            |

---

## Project Structure

```
perla/
├── backend/
│   ├── controllers/     # business logic (auth, user, wishes, tasks)
│   ├── middleware/      # JWT authentication check
│   ├── routes/          # URL-to-controller mapping
│   ├── prismaClient.js  # shared database connection
│   └── server.js        # Express server entry point
├── frontend/
│   ├── assets/          # default avatar
│   ├── css/             # stylesheets
│   ├── js/              # one script per page
│   └── pages/           # HTML pages
├── prisma/
│   ├── migrations/      # database history
│   └── schema.prisma    # data model (User, Wish, Task)
├── uploads/             # uploaded profile and cover images
└── package.json
```

---

## Getting Started

### Requirements

- [Node.js](https://nodejs.org) (LTS version)
- [VS Code](https://code.visualstudio.com) with the **Live Server** extension

### 1. Clone and install

```bash
git clone https://github.com/IsratJahan-IJ/perla.git
cd perla
npm install
```

### 2. Create the `.env` file

Create a file named `.env` in the project root and add:

```
PORT=3000
DATABASE_URL="file:./prisma/dev.db"
JWT_SECRET=choose_any_long_random_text
```

The `.env` file is private and is not included in this repository.

### 3. Create the database

```bash
npx prisma migrate dev
npx prisma generate
```

### 4. Start the backend

```bash
npm run dev
```

You should see `Perla server is running on http://localhost:3000`.

### 5. Start the frontend

In VS Code, right-click `frontend/pages/register.html` and choose **Open with Live Server**. The app opens at `http://127.0.0.1:5500`.

---

## API Overview

| Route                               | Purpose                             |
| ----------------------------------- | ----------------------------------- |
| `POST /api/auth/register`           | create an account                   |
| `POST /api/auth/login`              | log in and receive a JWT            |
| `GET / PUT /api/user/profile`       | read or update profile and bio      |
| `POST /api/user/profile-picture`    | upload a profile picture            |
| `POST /api/user/background-picture` | upload a cover image                |
| `PUT /api/user/change-password`     | change password                     |
| `DELETE /api/user/delete-account`   | delete the account and all its data |
| `GET / POST /api/wishes`            | list or create wishes               |
| `PUT / DELETE /api/wishes/:id`      | update or delete a wish             |
| `GET / POST /api/tasks`             | list or create tasks                |
| `PUT / DELETE /api/tasks/:id`       | update or delete a task             |

All routes except register and login require the header `Authorization: Bearer <token>`.

---

## Automated Tests

The Selenium and Pytest test suite lives in a separate repository:
**[perla_tests](https://github.com/IsratJahan-IJ/perla_tests)**

---

## Notes

- Email OTP verification was built and then removed from the active flow. New accounts are verified automatically, and `verify.html` is no longer used.
- The frontend calls the API at `http://localhost:3000`, so the backend must be running on port 3000.

---

## Author

Israt Jahan — [@IsratJahan-IJ](https://github.com/IsratJahan-IJ)
