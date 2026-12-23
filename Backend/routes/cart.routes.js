
import express from "express";

import {
  getCart,
  addToCart,
  removeFromCart,
  updateCartQuantity,
  clearCart
} from "../controllers/cart.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";


const router = express.Router();

// All routes require customer authentication
router.use(authMiddleware);


// Get Customer Cart
router.get("/", getCart);

// Add Product To Cart
router.post("/add", addToCart);

// Remove Product From Cart
router.delete("/remove/:productId", removeFromCart);

// Update Product Quantity
router.patch("/update/:productId", updateCartQuantity);

// Clear Customer Cart
router.delete("/clear", clearCart);

export default router;
