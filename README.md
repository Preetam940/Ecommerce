# 🛒 MERN Stack E-Commerce Web Application

A full-stack E-Commerce web application built using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)**. The application provides a seamless online shopping experience for customers and product management capabilities for sellers.

## 🚀 Features

### 🔐 Authentication & Authorization
- Customer and Seller registration and login.
- Secure authentication using JWT (Access Token & Refresh Token).
- HTTP-only cookie-based authentication.
- Email verification using OTP.
- Resend email verification OTP.
- Forgot password and reset password functionality.
- Role-based access control.
- Secure logout and token management.

### 👤 Customer Features
- Customer profile management.
- Browse available products.
- View detailed product information.
- Add products to cart.
- Update and remove cart items.
- Buy Now functionality.
- Secure checkout process.
- Place orders and view order details.
- Online payment integration using Razorpay.

### 🏪 Seller Features
- Dedicated seller authentication.
- Seller dashboard.
- Add new products.
- Update existing products.
- Delete products.
- View products listed by the seller.
- Upload multiple product images using ImageKit.
- Manage product stock and pricing.

### 📦 Product Management
- Product categorization.
- Dynamic category listing.
- Product details including name, description, price, stock, and images.
- Multiple image uploads.
- Image signature validation for secure uploads.
- Product listing and product details APIs.

### 💳 Payment Integration
- Razorpay payment gateway integration.
- Create Razorpay orders.
- Verify payment signatures on the backend.
- Payment status management.
- Order creation after successful payment.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Cookie Parser
- Multer

### Third-Party Services
- ImageKit – Product image storage and management.
- Razorpay – Online payment gateway.
- Resend – Email delivery and OTP verification.

### Development Tools
- Git & GitHub
- Postman
- VS Code
- MongoDB Atlas

## 📁 Project Structure

```text
Ecommerce/
│
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   ├── scripts/
│   ├── utils/
│   ├── index.js
│   ├── .env
│   └── package.json
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.jsx
│   ├── .env
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Preetam940/Ecommerce.git
cd Ecommerce
```

### 2. Backend Setup

Navigate to the Backend directory:

```bash
cd Backend
npm install
```

Create a `.env` file inside the Backend directory and configure the following environment variables:

```env
PORT=8000
MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret
PASSWORD_SECRET_KEY=your_password_token_secret

EMAIL_API_KEY=your_resend_api_key

IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Start the backend server:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal and navigate to the Frontend directory:

```bash
cd Frontend
npm install
```

Create a `.env` file inside the Frontend directory:

```env
VITE_API_BASE_URL=your_backend_api_base_url
```

Start the frontend development server:

```bash
npm run dev
```

### 4. Open the Application

Open the local URL displayed by Vite in your browser.

## 🔒 Security Implementations

- Password hashing and secure authentication.
- HTTP-only cookies for token storage.
- Access and refresh token management.
- Role-based authorization middleware.
- Email verification before accessing protected functionality.
- Backend payment signature verification.
- Image MIME type and file signature validation.
- Server-side input validation.

## 🎯 Project Objectives

- Build a real-world full-stack E-Commerce application.
- Understand and implement RESTful API architecture.
- Develop secure authentication and authorization systems.
- Integrate third-party services and payment gateways.
- Implement complete frontend and backend communication.
- Gain practical experience in full-stack application development.

## 👨‍💻 Developer

**Preetam Patel**

MERN Stack Developer | Junior Software Developer

- GitHub: [Preetam940](https://github.com/Preetam940)
- LinkedIn: [Preetam Patel](https://www.linkedin.com/in/preetampatel14/)

## ⭐ Support

If you find this project interesting, consider giving it a ⭐ on GitHub!

---
