import express from "express"
const router = express.Router()
import authMiddleware from "../middlewares/auth.middleware.js"
import sellerMiddleware from "../middlewares/seller.middleware.js"
import uploadProductImages from "../controllers/ImageKitUpload.controller.js"
import validateImageSignature from "../middlewares/validateImageSignature.middleware.js"
import upload from "../middlewares/upload.middleware.js"

router.post("/products/upload-images",authMiddleware,sellerMiddleware,upload.array("images",5),validateImageSignature,uploadProductImages)

export default router