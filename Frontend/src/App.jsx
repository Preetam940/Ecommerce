import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar"
import Home from "./components/Home"
import Products from "./components/Products"
import Login from "./components/Login"
import RegisterChoice from "./components/RegisterChoice";
import Register from "./components/Register";
import VerifyEmail from "./components/VerifyEmail";
import Profile from "./pages/Profile";
import ForgotPassword from "./components/ForgotPassword"
import VerifyResetOTP from "./components/VerifyResetOTP";
import ResetPassword from "./components/ResetPassword";
import SellerDashboard from "./components/SellerDashboard";
import PlacedOrders from "./components/PlacedOrders";
import ProductDetails from "./pages/ProductDetails.jsx"
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import OrderSuccess from "./pages/OrderSuccess.jsx"

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/products" element={<Products />} />
        <Route path="/register" element={<RegisterChoice />} />
        <Route path="/register/customer" element ={<Register role="CUSTOMER"/>}></Route>
        <Route path="/register/seller" element={<Register role="SELLER"/>}></Route>
        <Route path="/verify-email" element={ <VerifyEmail/>}></Route>
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={< Profile/>}></Route>
        <Route path="/seller/dashboard" element={<SellerDashboard/>}></Route>
        <Route path="/forgot-password" element={<ForgotPassword/>}></Route>
        <Route path="/verify-reset-otp" element={<VerifyResetOTP/>}></Route>
        <Route path="/reset-password" element={<ResetPassword/>}></Route>
        <Route path="/customer/placed-orders" element={<PlacedOrders/>}></Route>
        <Route path="/product/:id" element={<ProductDetails/>}></Route>
        <Route path="/customer/cart" element={<Cart/>}></Route>
        <Route path="/checkout" element={<Checkout/>}></Route>
        <Route path="/order-success" element={<OrderSuccess/>}></Route>
      </Routes>
    </BrowserRouter>
  );
}