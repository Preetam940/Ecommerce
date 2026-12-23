
import mongoose from "mongoose";
import razorpay from "../config/razorpay.js";
import PaymentModel from "../models/Payment.js";
import CartModel from "../models/Cart.js";
import ProductModel from "../models/product.model.js";
import crypto from "crypto";
import OrderModel from "../models/Order.js";

export async function createRazorpayOrder(req, res) {
  try {
    // 1. Customer role check
    if (req.user.role !== "CUSTOMER") {
      return res.status(403).json({
        success: false,
        message: "Only customers can place orders"
      });
    }

    // 2. Shipping address
    const {
      fullName,
      phone,
      addressLine,
      city,
      state,
      pincode,
      productId,
      quantity
    } = req.body;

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

    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid mobile number"
      });
    }

    if (!/^\d{6}$/.test(pincode.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid pincode"
      });
    }

    // 3. Identify checkout type
    let orderItems = [];
    let checkoutType;

    if (productId) {
      // Buy Now
      checkoutType = "BUY_NOW";

      if (
        !mongoose.isObjectIdOrHexString(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity"
        });
      }

      const product = await ProductModel.findOne({
        _id: productId,
        isActive: true
      });

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found"
        });
      }

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock"
        });
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.images?.[0] || ""
      });

    } else {
      // Cart Checkout
      checkoutType = "CART";

      const cart = await CartModel.findOne({
        user: req.user._id
      }).populate({
        path: "items.product",
        select: "name price images stock isActive"
      });

      if (!cart || cart.items.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Your cart is empty"
        });
      }

      for (const item of cart.items) {
        const product = item.product;

        if (!product || !product.isActive) {
          return res.status(400).json({
            success: false,
            message: "One or more products are unavailable"
          });
        }

        if (
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          product.stock < item.quantity
        ) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${product.name}`
          });
        }

        orderItems.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
          image: product.images?.[0] || ""
        });
      }
    }

    // 4. Calculate amount from database prices
    const totalAmount = orderItems.reduce(
      (total, item) =>
        total + item.price * item.quantity,
      0
    );

    const amountInPaise = Math.round(totalAmount * 100);

    if (
      !Number.isSafeInteger(amountInPaise) ||
      amountInPaise <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount"
      });
    }

    // 5. Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `receipt_${new mongoose.Types.ObjectId()}`
    });

    // 6. Save payment record
    const payment = await PaymentModel.create({
      user: req.user._id,
      razorpayOrderId: razorpayOrder.id,
      items: orderItems,
      shippingAddress: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        addressLine: addressLine.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim()
      },
      totalAmount,
      checkoutType,
      status: "CREATED"
    });

    // 7. Return payment details
    return res.status(201).json({
      success: true,
      message: "Payment order created successfully",
      key: process.env.RAZORPAY_KEY_ID,
      order: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency
      },
      paymentId: payment._id
    });

  } catch (error) {
    console.error("Create Razorpay Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order"
    });
  }
}



export async function verifyRazorpayPayment(req, res) {
  let session;

  try {
    // 1. Customer role check
    if (req.user.role !== "CUSTOMER") {
      return res.status(403).json({
        success: false,
        message: "Only customers can place orders"
      });
    }

    // 2. Payment details from frontend
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details are required"
      });
    }

    // 3. Find payment belonging to logged-in customer
    const payment = await PaymentModel.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment record not found"
      });
    }

    // 4. Handle already paid payment
    if (payment.status === "PAID") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
        order: payment.order
      });
    }

    if (payment.status !== "CREATED") {
      return res.status(409).json({
        success: false,
        message: "Payment is already being processed"
      });
    }

    // 5. Verify Razorpay signature
    const generatedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const signatureBuffer = Buffer.from(generatedSignature);
    const receivedSignatureBuffer = Buffer.from(
      razorpay_signature
    );

    if (
      signatureBuffer.length !== receivedSignatureBuffer.length ||
      !crypto.timingSafeEqual(
        signatureBuffer,
        receivedSignatureBuffer
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature"
      });
    }

    // 6. Verify payment directly from Razorpay
    const razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.status !== "captured" ||
      razorpayPayment.amount !== Math.round(payment.totalAmount * 100) ||
      razorpayPayment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not successfully captured"
      });
    }

    // 7. Atomically claim payment
    const claimedPayment = await PaymentModel.findOneAndUpdate(
      {
        _id: payment._id,
        user: req.user._id,
        status: "CREATED"
      },
      {
        $set: {
          status: "PROCESSING"
        }
      },
      {
        returnDocument : "after"
      }
    );

    if (!claimedPayment) {
      // Another request may have completed the payment
      const latestPayment = await PaymentModel.findById(
        payment._id
      );

      if (latestPayment?.status === "PAID") {
        return res.status(200).json({
          success: true,
          message: "Payment already verified",
          order: latestPayment.order
        });
      }

      return res.status(409).json({
        success: false,
        message: "Payment is already being processed"
      });
    }

    // 8. Start MongoDB transaction
    session = await mongoose.startSession();

    let createdOrder;

    await session.withTransaction(async () => {

      // Recheck payment inside transaction
      const currentPayment = await PaymentModel.findOne({
        _id: claimedPayment._id,
        user: req.user._id,
        status: "PROCESSING"
      }).session(session);

      if (!currentPayment) {
        throw new Error("PAYMENT_ALREADY_PROCESSED");
      }

      // 9. Reduce stock safely
      for (const item of currentPayment.items) {

        const updatedProduct = await ProductModel.findOneAndUpdate(
          {
            _id: item.product,
            isActive: true,
            stock: { $gte: item.quantity }
          },
          {
            $inc: {
              stock: -item.quantity
            }
          },
          {
            returnDocument : "after",
            session
          }
        );

        if (!updatedProduct) {
          throw new Error("INSUFFICIENT_STOCK");
        }
      }

      // 10. Create actual order
      const [order] = await OrderModel.create(
        [
          {
            user: currentPayment.user,
            items: currentPayment.items,
            shippingAddress: currentPayment.shippingAddress,
            totalAmount: currentPayment.totalAmount,
            status: "PLACED",
            paymentStatus: "PAID"
          }
        ],
        { session }
      );

      // 11. Update payment status
      const updatedPayment = await PaymentModel.findOneAndUpdate(
        {
          _id: currentPayment._id,
          status: "PROCESSING"
        },
        {
          $set: {
            status: "PAID",
            razorpayPaymentId: razorpay_payment_id,
            order: order._id
          }
        },
        {
          returnDocument : "after",
          session
        }
      );

      if (!updatedPayment) {
        throw new Error("PAYMENT_ALREADY_PROCESSED");
      }

      // 12. Clear cart only for CART checkout
      if (currentPayment.checkoutType === "CART") {
        await CartModel.findOneAndUpdate(
          {
            user: currentPayment.user
          },
          {
            $set: {
              items: []
            }
          },
          {
            session
          }
        );
      }

      createdOrder = order;
    });

    // 13. Success response
    return res.status(200).json({
      success: true,
      message: "Payment verified and order placed successfully",
      order: createdOrder
    });

  } catch (error) {
    console.error(
      "Verify Razorpay Payment Error:",
      error
    );

    if (error.message === "INSUFFICIENT_STOCK") {
      return res.status(409).json({
        success: false,
        message: "Product stock is no longer available. Refund or payment reconciliation is required."
      });
    }

    if (error.message === "PAYMENT_ALREADY_PROCESSED") {
      return res.status(409).json({
        success: false,
        message: "Payment is already being processed"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment"
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

