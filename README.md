# 💼 Job Application Tracker

<p align="center">
  A full-stack MERN application to manage job applications, track recruitment progress, analyze application statistics, and organize your job search in one place.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-2026-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-Framework-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/JWT-Authentication-black?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT" />
  <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
</p>

---

## 📸 Screenshots

<!-- Replace these paths with your actual screenshot paths -->

### Dashboard

![Dashboard Screenshot](./screenshots/dashboard.png)

### Applications

![Applications Screenshot](./screenshots/applications.png)

### Analytics

![Analytics Screenshot](./screenshots/analytics.png)

### Settings

![Settings Screenshot](./screenshots/settings.png)

### Authentication

![Login Screenshot](./screenshots/login.png)

---

## ✨ Features

### 🔐 Authentication

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected frontend routes
- Protected backend API endpoints
- User-specific application data
- Logout functionality

### 📊 Dashboard

- Overview of total job applications
- Applied, Interview, Offer, and Rejected statistics
- Recent job applications
- Application progress overview

### 💼 Applications Management

- Add new job applications
- Edit existing applications
- Delete applications
- Search applications by company or job title
- Filter applications by status
- Store company name and job title
- Store job location
- Track application dates
- Save job posting URLs
- Add notes for each application

### 📈 Analytics

- Application status breakdown
- Application statistics
- Status distribution charts
- Recruitment pipeline overview
- Recent application activity

### ⚙️ Settings

- Update profile information
- Switch between light and dark themes
- View account information
- Secure logout

### 🌱 Database Seeding

- Preconfigured demo job applications
- Seed script for populating MongoDB
- Seed data associated with a registered user
- Idempotent seeding to avoid duplicate demo records

---

## 🛠️ Tech Stack

| Technology | Purpose           |
| ---------- | ----------------- |
| React.js   | Frontend UI       |
| JavaScript | Application logic |
| Node.js    | Backend runtime   |
| Express.js | REST API          |
| MongoDB    | Database          |
| Mongoose   | Database modeling |
| JWT        | Authentication    |
| bcrypt     | Password hashing  |
| CSS        | Styling           |

---

## 📂 Project Structure

```text
job-application-tracker-mern/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── services/
│       ├── hooks/
│       ├── assets/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   │   └── seed.js
│   ├── .env.example
│   └── server.js
│
├── screenshots/
│   ├── dashboard.png
│   ├── applications.png
│   ├── analytics.png
│   ├── settings.png
│   └── login.png
│
├── package.json
└── README.md
```

---

## 🚀 Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- [MongoDB](https://www.mongodb.com/)
- [Git](https://git-scm.com/)
- npm

### 1. Clone the repository

```bash
git clone https://github.com/ajinkya029/job-application-tracker-mern.git
```

### 2. Navigate to the project

```bash
cd job-application-tracker-mern
```

### 3. Install dependencies

```bash
npm install
npm run install:all
```

### 4. Configure environment variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/job_tracker
JWT_SECRET=your_secure_random_secret
SEED_USER_EMAIL=your_registered_email@gmail.com
```

**Important:** Generate a secure JWT secret. Never commit your `.env` file to GitHub.

### 5. Start the application

From the project root:

```bash
npm run dev
```

The application should now be available at:

| Service     | URL                   |
| ----------- | --------------------- |
| Frontend    | http://localhost:5173 |
| Backend API | http://localhost:5000 |

---

## 🌱 Seed Demo Applications

You can populate your database with 10 sample job applications.

First, register an account through the application.

Set the registered email in `server/.env`:

```env
SEED_USER_EMAIL=your_registered_email@gmail.com
```

Run the seed command from the project root:

```bash
npm run seed --prefix server
```

The script inserts or updates the demo applications associated with that user.

---

## 📋 Application Statuses

The application supports the following job application statuses:

| Status    | Description                     |
| --------- | ------------------------------- |
| Saved     | Job opportunity saved for later |
| Applied   | Application submitted           |
| Interview | Interview process started       |
| Offer     | Job offer received              |
| Rejected  | Application rejected            |

---

## 🔒 Security

- Passwords are hashed before storage.
- JWT tokens are used for authentication.
- Protected API routes require valid authentication.
- Users can access only their own job applications.
- Environment variables are used for sensitive configuration.

---

## 🔮 Future Improvements

- Email notifications for interview reminders
- Resume upload and management
- Interview scheduling and calendar integration
- Job application deadlines and reminders
- Export applications to CSV or PDF
- Advanced analytics and application conversion rates

---

## 👨‍💻 Author

**Ajinkya Dhatrak**

<p>
  <a href="https://github.com/ajinkya029">
    <img src="https://img.shields.io/badge/GitHub-ajinkya029-181717?style=for-the-badge&logo=github" alt="GitHub" />
  </a>
</p>

---

<p align="center">
  ⭐ If you find this project useful, consider giving it a star!
</p>
