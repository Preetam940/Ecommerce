
import mongoose from "mongoose";
import OrderModel from "../models/Order.js";
import CartModel from "../models/Cart.js";
import ProductModel from "../models/product.model.js";

export async function placeOrder(req, res) {
  const session = await mongoose.startSession();

  try {
    // Only customers can place orders

    console.log("Logged in user:", req.user);
    console.log("User role:", req.user?.role);
    if (req.user.role !== "CUSTOMER") {
      return res.status(403).json({
        success: false,
        message: "Only customers can place orders"
      });
    }

    const {
      fullName,
      phone,
      addressLine,
      city,
      state,
      pincode
    } = req.body;

    // Validate shipping address
    if (
      !fullName?.trim() ||
      !phone?.trim() ||
      !addressLine?.trim() ||
      !city?.trim() ||
      !state?.trim() ||
      !pincode?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All shipping address fields are required"
      });
    }
    const phoneRegex = /^[6-9]\d{9}$/;
const pincodeRegex = /^\d{6}$/;

if (!phoneRegex.test(phone.trim())) {
  return res.status(400).json({
    success: false,
    message: "Please enter a valid Indian mobile number"
  });
}

if (!pincodeRegex.test(pincode.trim())) {
  return res.status(400).json({
    success: false,
    message: "Please enter a valid 6-digit pincode"
  });
}

    let createdOrder;

    await session.withTransaction(async () => {

      // 1. Find customer's cart
      const cart = await CartModel.findOne({
        user: req.user._id
      })
        .populate({
          path: "items.product",
          select: "name price images stock isActive"
        })
        .session(session);

      if (!cart || cart.items.length === 0) {
        throw new Error("Your cart is empty");
      }

      // 2. Validate products and stock
      const orderItems = [];

      for (const item of cart.items) {
        const product = item.product;

        if (!product || !product.isActive) {
          throw new Error("One or more products are unavailable");
        }

        if (product.stock < item.quantity) {
          throw new Error(
            `Insufficient stock for ${product.name}`
          );
        }

        orderItems.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
          image: product.images?.[0] || ""
        });
      }

      // 3. Calculate total amount on backend
      const totalAmount = orderItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );

      // 4. Reduce product stock
      for (const item of cart.items) {
        const result = await ProductModel.updateOne(
          {
            _id: item.product._id,
            isActive: true,
            stock: { $gte: item.quantity }
          },
          {
            $inc: { stock: -item.quantity }
          },
          { session }
        );

        if (result.modifiedCount !== 1) {
          throw new Error(
            `Stock unavailable for ${item.product.name}`
          );
        }
      }

      // 5. Create order
      const orders = await OrderModel.create(
        [
          {
            user: req.user._id,
            items: orderItems,
            shippingAddress: {
              fullName,
              phone,
              addressLine,
              city,
              state,
              pincode
            },
            totalAmount
          }
        ],
        { session }
      );

      createdOrder = orders[0];

      // 6. Clear customer's cart
      cart.items = [];
      await cart.save({ session });

    });

    // Transaction committed successfully
    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: createdOrder
    });

  } catch (error) {
    console.error("Place Order Error:", error);

    const clientErrors = [
      "Your cart is empty"
    ];

    const isClientError =
      clientErrors.includes(error.message) ||
      error.message.startsWith("Insufficient stock") ||
      error.message.startsWith("Stock unavailable") ||
      error.message.startsWith("One or more products");

    return res.status(isClientError ? 400 : 500).json({
      success: false,
      message: isClientError
        ? error.message
        : "Internal server error"
    });

  } finally {
    await session.endSession();
  }
}

export async function getMyOrders(req, res) {
  try {


    const orders = await OrderModel.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      orders
    });

  } catch (error) {
    console.error("Get My Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}
export async function getOrderById(req, res) {
  try {

    if (req.user.role !== "CUSTOMER") {
  return res.status(403).json({
    success: false,
    message: "Only customers can access orders"
  });
}
    const { orderId } = req.params;

    if (!mongoose.isObjectIdOrHexString(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    const order = await OrderModel.findOne({
      _id: orderId,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order fetched successfully",
      order
    });

  } catch (error) {
    console.error("Get Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}

export async function cancelOrder(req, res) {
  const session = await mongoose.startSession();

  try {
    const { orderId } = req.params;

    if (!mongoose.isObjectIdOrHexString(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    let cancelledOrder;

    await session.withTransaction(async () => {

      // 1. Find customer's order
      const order = await OrderModel.findOne({
        _id: orderId,
        user: req.user._id
      }).session(session);

      if (!order) {
        throw new Error("Order not found");
      }

      // 2. Check order status
      if (order.status !== "PLACED") {
        throw new Error(
          "This order cannot be cancelled"
        );
      }

      // 3. Restore product stock
       // 3. Restore product stock
for (const item of order.items) {

  const result = await ProductModel.updateOne(
    {
      _id: item.product
    },
    {
      $inc: {
        stock: item.quantity
      }
    },
    { session }
  );

  if (result.modifiedCount !== 1) {
    throw new Error("Unable to restore product stock");
  }
}

      // 4. Update order status
      order.status = "CANCELLED";

      await order.save({ session });

      cancelledOrder = order;

    });

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order: cancelledOrder
    });

  } catch (error) {
    console.error("Cancel Order Error:", error);

    const isClientError = [
      "Order not found",
      "This order cannot be cancelled"
    ].includes(error.message);

    return res.status(isClientError ? 400 : 500).json({
      success: false,
      message: isClientError
        ? error.message
        : "Internal server error"
    });

  } finally {
    await session.endSession();
  }
}

export async function MyOrders(req, res) {
  try {
    const orders = await OrderModel.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully",
      orders,
    });

  } catch (error) {
    console.log("Get My Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

