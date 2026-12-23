import dotenv from "dotenv"
dotenv.config()
import express from "express"
const app = express()
import cors from "cors"
app.use(cors({
       origin : process.env.CLIENT_URL || "http://localhost:5173",
       credentials : true
}))
import helmet from "helmet"
app.use(helmet())
app.use(express.json())
import cookieParser from "cookie-parser"
app.use(cookieParser())
import connectDB from "./config/db.js"
import authrouter from "./routes/auth.routes.js"
import getCategoriesrouter from "./routes/category.routes.js"
import productrouter from "./routes/product.routes.js"
import imageuploadrouter from "./routes/imageupload.routes.js"
import cartRouter from "./routes/cart.routes.js"
import orderRoutes from "./routes/order.routes.js"
import paymentRoutes from "./routes/payment.routes.js"



const Port = process.env.PORT || 8000

app.use('/api/auth',authrouter)
app.use("/api",getCategoriesrouter)
app.use("/api",productrouter)
app.use("/api",imageuploadrouter)
app.use("/api/cart",cartRouter)
app.use("/api/orders",orderRoutes)
app.use("/api/payment",paymentRoutes)



async function startServer()
{
 try
 {
      await connectDB()
      app.listen(Port,()=>{
           console.log(`Server is running at the port ${Port}`);
           
      })
 }
 catch(err)
 {
       console.log("Server connection failed",err);
       process.exit(1);
 }

}

startServer()