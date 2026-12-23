import { Link } from "react-router-dom";
import {
  RiShoppingBagLine,
  RiShoppingCart2Line,
  RiUserLine
} from "@remixicon/react";

import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, loading, logout } = useAuth();

 
  

  return (
    <div className="bg-blue-400 w-full h-24 flex justify-between items-center gap-10 text-2xl text-amber-50 p-5">

      <Link to="/">
        <RiShoppingBagLine size={48} className="ml-5 cursor-pointer" />
      </Link>

      <div className="flex items-center gap-10">

        <Link to="/">Home</Link>
      <Link to="/products">Products</Link>

        {!loading && !user && (
          <>
            <Link to="/register">Register</Link>
            <Link to="/login">Login</Link>
          </>
        )}

        {!loading && user?.role === "CUSTOMER" && (
          <Link to="/customer/placed-orders">
            Orders
          </Link>
        )}

        {!loading && user?.role === "CUSTOMER" && (
          <Link to="/customer/cart">
            <RiShoppingCart2Line className="hover:scale-105 cursor-pointer" />
          </Link>
        )}

        {!loading && user?.role === "SELLER" && (
          <Link to="/seller/dashboard">Dashboard</Link>
        )}

        {!loading && user && (
          <Link to="/profile">
            <RiUserLine className="hover:scale-105 cursor-pointer" />
          </Link>
        )}

        {!loading && user && (
          <button
            onClick={logout}
            className="bg-white text-blue-500 px-4 py-2 rounded-lg text-base hover:bg-blue-50 transition cursor-pointer"
          >
            Logout
          </button>
        )}

      </div>
    </div>
  );
}