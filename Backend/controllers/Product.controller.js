import ProductModel from "../models/product.model.js";
import categoryModel from "../models/category.model.js";
import mongoose from "mongoose";

async function createProduct(req, res) {
  try {
    const sellerId = req.user._id;

    const { name, description, price, stock, images, category } = req.body;

    if (typeof name !== "string") {
      return res.status(400).json({
        message: "Product name must be in correct format",
      });
    }

    if (!name.trim()) {
      return res.status(400).json({
        message: "Product name cannot be empty",
      });
    }

    if (!Number.isFinite(price) || price <= 0) {
      return res.status(400).json({
        message: "Price must be a number and greater than zero",
      });
    }

    if (typeof stock !== "number") {
      return res.status(400).json({
        message: "stock must be a number",
      });
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({
        message: "stock can be zero or greater than zero",
      });
    }

    if (!mongoose.isObjectIdOrHexString(category)) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const findCategory = await categoryModel.findOne({
      _id: category,
      isActive: true,
    });

    if (!findCategory) {
      return res.status(404).json({
        message: "category not found or inactive",
      });
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        message: "Description must be a string",
      });
    }

    if (images !== undefined) {
      if (!Array.isArray(images)) {
        return res.status(400).json({
          message: "Images must be an array",
        });
      }

      if (!images.every((image) => typeof image === "string")) {
        return res.status(400).json({
          message: "Every image must be a string",
        });
      }
    }

    const product = await ProductModel.create({
      name: name.trim(),
      description,
      price,
      stock,
      images: images || [],
      category,
      seller: sellerId,
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function getMyProducts(req, res) {
  try {
    const sellerId = req.user._id;

    const findProducts = await ProductModel.find({
      seller: sellerId,
      isActive : true
    }).select("-seller").populate("category","name slug")

    return res.status(200).json({
      success: true,
      products: findProducts,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function getProductById(req, res) {
  try {
    const productId = req.params.id;

    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const product = await ProductModel.findOne({
      _id: productId,
      isActive: true,
    })
      .select("-seller")
      .populate("category", "name slug");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product: product,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function updateProduct(req, res) {
  try {
    const productId = req.params.id;

    const { name, description, price, stock, images, category } = req.body;

    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const sellerId = req.user._id;

    const product = await ProductModel.findOne({
      _id: productId,
      seller: sellerId,
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const updates = {};

    if (name !== undefined) {
      if (typeof name === "string" && name.trim().length !== 0) {
        updates.name = name.trim();
      } else {
        return res.status(400).json({
          message: "name must be a non-empty string",
        });
      }
    }

    if (description !== undefined) {
      if (typeof description === "string") {
        updates.description = description.trim();
      } else {
        return res.status(400).json({
          message: "Description must be a string",
        });
      }
    }

    if (price !== undefined) {
      if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).json({
          message: "Price must be a number and greater than zero",
        });
      } else {
        updates.price = price;
      }
    }

    if (stock !== undefined) {
      if (!Number.isFinite(stock) || !Number.isInteger(stock) || stock < 0) {
        return res.status(400).json({
          message: "stock can be zero or greater than zero",
        });
      } else {
        updates.stock = stock;
      }
    }

    if (images !== undefined) {
      if (!Array.isArray(images)) {
        return res.status(400).json({
          message: "Images must be an array",
        });
      }

      if (!images.every((image) => typeof image === "string")) {
        return res.status(400).json({
          message: "Every image must be a string",
        });
      }

      updates.images = images;
    }

    if (category !== undefined) {
      if (!mongoose.isObjectIdOrHexString(category)) {
        return res.status(400).json({
          message: "Invalid category ID",
        });
      }

      const findCategory = await categoryModel.findOne({
        _id: category,
        isActive: true,
      });

      if (!findCategory) {
        return res.status(404).json({
          message: "category not found or inactive",
        });
      }

      updates.category = category;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "At least one field is required to update",
      });
    }

    Object.assign(product, updates);
    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function getProducts(req, res) {
  try {
   
     const filter = {
       isActive : true,
     }

     if(req.query.category)
     {
         filter.category = req.query.category
     }

     const products = await ProductModel.find(filter).select("-seller").populate("category", "name slug")

    return res.status(200).json({
      success: true,
      message: "Products fetched successfully",
      products,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function deleteProduct(req, res) {
  try {
    const productId = req.params.id;
    
    const sellerId = req.user._id

    if (!mongoose.isObjectIdOrHexString(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const product = await ProductModel.findOne({
            _id : productId,
            seller : sellerId,
            isActive : true
    })

    if(!product)
    {
          return res.status(404).json({
             message : "Product not found"
          })
    }

    product.isActive = false
    await product.save()

    return res.status(200).json({
          message : "Product deleted successfully"
    })
    


  } catch (err) 
  {
            return res.status(500).json({
                 message : "Internal server error"
            })
  }
}
export {
  createProduct,
  getMyProducts,
  getProductById,
  updateProduct,
  getProducts,
  deleteProduct,
};
