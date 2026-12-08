# Online Course Platform

A full-stack Online Course Platform built with the MERN stack, JWT authentication, Nodemailer email notifications, and Razorpay (Test Mode) payment integration for the Synent Technologies internship (Task 8).

## Features

- **Authentication & Security:** User registration, email verification (SHA-256 hashed tokens with 24h expiry), JWT login, forgot/reset password flow (1h expiry), and role-based route protection (`user` and `admin`).
- **Course Catalog & Search:** Browse courses with debounced search (title and description), category filtering, and price display (`Free` or INR).
- **Razorpay Test Payments:** Server-side order creation, HMAC-SHA256 signature verification using `crypto.timingSafeEqual`, and direct enrollment for free courses.
- **Learning Player & Progress Tracking:** Responsive 16:9 YouTube and `.mp4`/`.webm` video playback, module/lesson outline, lesson completion toggles, and automatic progress percentage calculation.
- **Admin Panel:** Dashboard metrics (courses, users, enrollments, revenue), full Course/Module/Lesson CRUD editor, user directory, and enrollment tracker.
- **Email Notifications:** Welcome & verification emails, password reset emails, and enrollment confirmation emails via Nodemailer.

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM, Axios, React Hot Toast, Plain CSS
- **Backend:** Node.js, Express, Mongoose, JSON Web Token, bcryptjs, Morgan
- **Database:** MongoDB
- **Payments:** Razorpay (Test Mode)
- **Email:** Nodemailer (SMTP)

## Folder Structure

```text
synent-task8-courseplatform-satya/
├── client/
│   ├── src/
│   │   ├── api/            # Axios instance with JWT & 401 interceptors
│   │   ├── components/     # Navbar, Footer
│   │   ├── context/        # AuthContext
│   │   ├── pages/
│   │   │   ├── auth/       # Login, Register, VerifyEmail, ForgotPassword, ResetPassword
│   │   │   ├── user/       # Courses, CourseDetails, MyCourses, Learn
│   │   │   ├── admin/      # AdminLayout, Dashboard, ManageCourses, CourseEditor, Users, Enrollments
│   │   │   ├── Home.jsx
│   │   │   └── NotFound.jsx
│   │   ├── routes/         # ProtectedRoute, AdminRoute
│   │   ├── styles/         # global.css
│   │   ├── utils/          # razorpay.js, video.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/             # db.js, razorpay.js
│   ├── controllers/        # authController, courseController, adminController, paymentController, enrollmentController
│   ├── middleware/         # auth.js, errorHandler.js
│   ├── models/             # User, Course, Enrollment, Payment
│   ├── routes/             # authRoutes, courseRoutes, adminRoutes, paymentRoutes, enrollmentRoutes
│   ├── utils/              # generateToken, sendEmail, validators
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js (v18+ recommended)
- MongoDB (local instance or MongoDB Atlas URI)
- Razorpay account (Test Mode API keys)
- SMTP credentials (e.g., Mailtrap, Gmail App Password, or Ethereal)

## Setup & Installation

### 1. Server Setup

```powershell
cd server
Copy-Item .env.example .env
npm install
```

Configure `server/.env`:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Environment mode (`development` or `production`) | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/course_platform` |
| `JWT_SECRET` | Secret key for signing JWTs | `your_jwt_secret_here` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `CLIENT_URL` | Frontend URL for CORS and email links | `http://localhost:5173` |
| `RAZORPAY_KEY_ID` | Razorpay Test Key ID | `rzp_test_your_key_id` |
| `RAZORPAY_KEY_SECRET` | Razorpay Test Key Secret | `your_razorpay_key_secret` |
| `SMTP_HOST` | SMTP server host | `smtp.example.com` |
| `SMTP_PORT` | SMTP port (`587` or `465`) | `587` |
| `SMTP_USER` | SMTP username | `your_smtp_user` |
| `SMTP_PASS` | SMTP password | `your_smtp_password` |
| `EMAIL_FROM` | Sender email address | `noreply@example.com` |
| `ADMIN_EMAIL` | Seeded admin account email | `admin@example.com` |
| `ADMIN_PASSWORD` | Seeded admin account password | `admin123456` |

Seed the admin user and sample courses, then start the server:

```powershell
node seed.js
npm run dev
```

### 2. Client Setup

```powershell
cd client
Copy-Item .env.example .env
npm install
npm run dev
```

Configure `client/.env`:

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

The client runs on `http://localhost:5173` and the server runs on `http://localhost:5000`.

## Razorpay Test Mode Notes

- Never use live Razorpay keys in development. Use `rzp_test_...` keys only.
- Course prices are always read from MongoDB on the server; client-supplied amounts are ignored.
- Signature verification uses `crypto.timingSafeEqual` with HMAC-SHA256 (`order_id|payment_id`).
- In the Razorpay Test Checkout modal, use `success@razorpay` for UPI or test cards from the official Razorpay Test Card documentation.

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register user & send verification email |
| `GET` | `/api/auth/verify/:token` | Public | Verify email address |
| `POST` | `/api/auth/login` | Public | Login & receive JWT |
| `POST` | `/api/auth/forgot-password` | Public | Request password reset email |
| `POST` | `/api/auth/reset-password/:token` | Public | Reset password |
| `GET` | `/api/auth/me` | Protected | Get logged-in user |
| `GET` | `/api/courses` | Public | List/search/filter courses |
| `GET` | `/api/courses/categories` | Public | List distinct course categories |
| `GET` | `/api/courses/:id` | Public | Get course details (without `videoUrl`) |
| `POST` | `/api/payment/create-order` | Protected | Create Razorpay order or enroll free |
| `POST` | `/api/payment/verify` | Protected | Verify Razorpay payment & enroll |
| `GET` | `/api/enrollments/my` | Protected | Get user's enrolled courses & progress |
| `GET` | `/api/enrollments/:courseId` | Protected | Get full enrolled course with `videoUrl`s |
| `PUT` | `/api/enrollments/:courseId/lessons/:lessonId/complete` | Protected | Mark lesson complete |
| `PUT` | `/api/enrollments/:courseId/lessons/:lessonId/incomplete` | Protected | Mark lesson incomplete |
| `POST` | `/api/admin/courses` | Admin | Create course |
| `GET` | `/api/admin/courses/:id` | Admin | Get full course for editing |
| `PUT` | `/api/admin/courses/:id` | Admin | Update course |
| `DELETE` | `/api/admin/courses/:id` | Admin | Delete course & its enrollments |
| `POST` | `/api/admin/courses/:id/modules` | Admin | Add module |
| `PUT` | `/api/admin/courses/:id/modules/:moduleId` | Admin | Rename module |
| `DELETE` | `/api/admin/courses/:id/modules/:moduleId` | Admin | Delete module |
| `POST` | `/api/admin/courses/:id/modules/:moduleId/lessons` | Admin | Add lesson |
| `PUT` | `/api/admin/courses/:id/modules/:moduleId/lessons/:lessonId` | Admin | Update lesson |
| `DELETE` | `/api/admin/courses/:id/modules/:moduleId/lessons/:lessonId` | Admin | Delete lesson |
| `GET` | `/api/admin/users` | Admin | List all users |
| `GET` | `/api/admin/enrollments` | Admin | List all enrollments |

## Screenshots

- *Course Catalog:* `<!-- Add screenshot here -->`
- *Course Details & Razorpay Checkout:* `<!-- Add screenshot here -->`
- *Learning Player:* `<!-- Add screenshot here -->`
- *Admin Dashboard & Course Editor:* `<!-- Add screenshot here -->`

## Author

**Satya** — Synent Technologies Internship (Task 8)
