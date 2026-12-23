import express from "express"
const router = express.Router()
import { createProduct , getMyProducts , getProductById , updateProduct , getProducts, deleteProduct } from "../controllers/Product.controller.js"
import sellerMiddleware from "../middlewares/seller.middleware.js"
import authMiddleware from "../middlewares/auth.middleware.js"


router.post("/createProduct",authMiddleware,sellerMiddleware,createProduct)
router.get("/products/my-products",authMiddleware,sellerMiddleware,getMyProducts)
router.get("/product/:id",getProductById)
router.patch("/update-product/:id",authMiddleware,sellerMiddleware,updateProduct)
router.get("/products",getProducts)
router.delete("/delete-product/:id",authMiddleware,sellerMiddleware,deleteProduct)

export default router