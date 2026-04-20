# 💰 Personal Finance Tracker API


![Node.js](https://img.shields.io/badge/Node.js-18-green)
![Express](https://img.shields.io/badge/Express.js-black)
![MongoDB](https://img.shields.io/badge/MongoDB-green)
![License](https://img.shields.io/badge/license-MIT-blue)


A production-style backend API for managing personal finances, built with Node.js, Express, and MongoDB. It supports authentication, transactions, dashboards, admin analytics, and audit logging.


## 📸 Project Highlights

- Built REST API with Express.js
- Implemented MongoDB aggregation pipelines
- Designed finance tracking system (income/expense/loan/debt)
- Integrated authentication and file uploads
- Implemented admin + user dashboards


## 🚀 Features

### 👤 Authentication & Users
- JWT-based authentication
- User registration & login
- Profile management
- Profile picture upload (Multer)

### 💸 Finance System
- Income / Expense / Loan / Debt tracking
- Category-based organization
- Soft delete support

### 📊 Dashboard Analytics
- Total balance calculation
- Monthly trends
- Top categories (by amount & count)
- Recent transactions

### 🛠 Admin Panel
- User management
- Transaction monitoring
- Category analytics
- System-wide dashboard
- Audit logs tracking

### 🔐 Security
- Helmet security headers
- CORS protection
- Rate limiting (anti-spam & brute force protection)
- Input validation (Zod)

### 📁 File Handling
- Image upload for user profiles
- Static file serving

### 📄 API Documentation
- Swagger UI integration


## 🧠 Tech Stack

- Node.js
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- Zod Validation
- Multer (file uploads)
- Swagger (API Docs)
- Helmet / CORS / Rate Limiting

## ⭐ Why this project matters
This project demonstrates:
- Ability to design scalable backend systems
- Strong understanding of authentication & security
- Real-world data modeling with MongoDB
- Experience building production-style APIs

## 📊 API Documentation
 👉 [Swagger Docs](http://localhost:4000/docs)

 
## ⚙️ Installation

   ```bash
   git clone https://github.com/your-username/personal-finance-tracker-api.git
   cd personal-finance-tracker-api
   npm install
   npm run dev
   ```

## 🔐 Environment Variables
  - Create a .env file:
  ```env
  PORT=4000
  MONGO_URI=your_mongodb_url
  JWT_SECRET=your_secret_key
  ```

## 👨‍💻 Author
 - Built by: [@Aisha](https://github.com/AishaKeyf)

