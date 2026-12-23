import { registerValidations , verifyEmailValidations, loginValidations } from "../validators/auth.validator.js"
import { registerCustomer , registerSeller , verifyEmail, loginUser , logoutUser , refreshTokenController , resendOTP , forgotPassword , verifyResetOTP , resetPassword} from "../controllers/auth.controller.js"
import getMeController from "../controllers/getProfile.controller.js"
import authMiddleware from "../middlewares/auth.middleware.js"
import express from "express"
const router = express.Router()


router.post('/register/customer',registerValidations,registerCustomer)
router.post('/register/seller',registerValidations,registerSeller)
router.post('/login',loginValidations, loginUser)
router.post('/logout',logoutUser)
router.post('/verify-email',verifyEmailValidations,verifyEmail)
router.post('/refresh-token',refreshTokenController)
router.post('/resend-otp',resendOTP)
router.post('/forgot-password',forgotPassword)
router.post('/verify-reset-otp',verifyResetOTP)
router.post('/reset-password',resetPassword)
router.get("/me",authMiddleware,getMeController)




export default router