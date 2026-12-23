import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";

import {
  createRazorpayOrder,
  verifyRazorpayPayment
} from "../controllers/payment.controller.js";

const router = express.Router();

// Create Razorpay Order
router.post(
  "/create-order",
  authMiddleware,
  createRazorpayOrder
);

// Verify Razorpay Payment
router.post(
  "/verify",
  authMiddleware,
  verifyRazorpayPayment
);

export default router;