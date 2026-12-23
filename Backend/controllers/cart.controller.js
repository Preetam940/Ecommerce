
import mongoose from "mongoose";
import CartModel from "../models/Cart.js";
import ProductModel from "../models/product.model.js";

// 1. Get Customer Cart
export async function getCart(req, res) {
  try {
    const cart = await CartModel.findOne({
      user: req.user._id
    }).populate({
      path: "items.product",
      select: "name price images stock isActive"
    });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is empty",
        cart: { items: [] }
      });
    }

    return res.status(200).json({
      success: true,
      message: "Cart fetched successfully",
      cart
    });

  } catch (err) {
    console.log("Get Cart Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}


// 2. Add Product To Cart
export async function addToCart(req, res) {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer"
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

    if (product.stock < 1) {
      return res.status(400).json({
        success: false,
        message: "Product is out of stock"
      });
    }

    let cart = await CartModel.findOne({
      user: req.user._id
    });

    if (!cart) {
      cart = new CartModel({
        user: req.user._id,
        items: []
      });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {

      const updatedQuantity = existingItem.quantity + quantity;

      if (updatedQuantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: "Requested quantity exceeds available stock"
        });
      }

      existingItem.quantity = updatedQuantity;

    } else {

      if (quantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: "Requested quantity exceeds available stock"
        });
      }

      cart.items.push({
        product: productId,
        quantity
      });
    }

    await cart.save();

    await cart.populate({
      path: "items.product",
      select: "name price images stock isActive"
    });

    return res.status(200).json({
      success: true,
      message: "Product added to cart successfully",
      cart
    });

  } catch (err) {
    console.log("Add To Cart Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}


// 3. Remove Product From Cart
export async function removeFromCart(req, res) {
  try {
    const { productId } = req.params;

    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const cart = await CartModel.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    const itemExists = cart.items.some(
      (item) => item.product.toString() === productId
    );

    if (!itemExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart"
      });
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId
    );

    await cart.save();

    await cart.populate({
  path: "items.product",
  select: "name price images stock isActive"
});

    return res.status(200).json({
      success: true,
      message: "Product removed from cart successfully",
      cart
    });

  } catch (err) {
    console.log("Remove From Cart Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}


// 4. Update Cart Product Quantity
export async function updateCartQuantity(req, res) {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer"
      });
    }

    const cart = await CartModel.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found"
      });
    }

    const cartItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart"
      });
    }

    const product = await ProductModel.findOne({
      _id: productId,
      isActive: true
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product is no longer available"
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available stock"
      });
    }

    cartItem.quantity = quantity;

    await cart.save();

    await cart.populate({
      path: "items.product",
      select: "name price images stock isActive"
    });

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully",
      cart
    });

  } catch (err) {
    console.log("Update Cart Quantity Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}


// 5. Clear Customer Cart
export async function clearCart(req, res) {
  try {
    const cart = await CartModel.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Cart is already empty"
      });
    }

    cart.items = [];

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      cart
    });

  } catch (err) {
    console.log("Clear Cart Error:", err);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
}
