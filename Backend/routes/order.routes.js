
import express from "express";

import authMiddleware from "../middlewares/auth.middleware.js";

import {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder , MyOrders
} from "../controllers/order.controller.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/place", placeOrder);

router.get("/my-orders", getMyOrders);

router.get("/:orderId", getOrderById);

router.patch("/cancel/:orderId", cancelOrder);

router.get("/my-orders",MyOrders)

export default router;
