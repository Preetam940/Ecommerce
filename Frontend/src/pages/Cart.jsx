
import { useState, useEffect } from "react";
import api from "../services/axiosInstance.js";
import { useNavigate } from "react-router-dom";

export default function Cart() {

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Fetch Cart
  useEffect(() => {

    async function fetchCart() {
      try {

        const response = await api.get("/api/cart");

        setCartItems(response.data.cart.items);

      } catch (err) {

        setError(
          err.response?.data?.message || "Failed to fetch cart"
        );

      } finally {

        setLoading(false);

      }
    }

    fetchCart();

  }, []);

  // Update Product Quantity
  async function handleUpdateQuantity(productId, quantity) {
    try {

      const response = await api.patch(
        `/api/cart/update/${productId}`,
        { quantity }
      );

      setCartItems(response.data.cart.items);

    } catch (err) {

      alert(
        err.response?.data?.message || "Failed to update quantity"
      );

    }
  }

  // Remove Product From Cart
  async function handleRemoveItem(productId) {
    try {

      const response = await api.delete(
        `/api/cart/remove/${productId}`
      );

      setCartItems(response.data.cart.items);

    } catch (err) {

      alert(
        err.response?.data?.message || "Failed to remove product"
      );

    }
  }

  // Calculate Total Items
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate Subtotal
  const subtotal = cartItems.reduce(
    (total, item) =>
      total + item.product.price * item.quantity,
    0
  );

  // Loading State
  if (loading) {
    return (
      <p className="text-center mt-10">
        Loading cart...
      </p>
    );
  }

  // Error State
  if (error) {
    return (
      <p className="text-center mt-10 text-red-500">
        {error}
      </p>
    );
  }

  return (

    <div className="min-h-screen bg-gray-100 py-10 px-4">

      <div className="max-w-5xl mx-auto">

        <h1 className="text-3xl font-bold mb-8">
          My Cart
        </h1>

        {cartItems.length === 0 ? (

          <p className="text-center text-gray-500 mt-16">
            Your cart is empty.
          </p>

        ) : (

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Cart Products */}
            <div className="lg:col-span-2 flex flex-col gap-5">

              {cartItems.map((item) => (

                <div
                  key={item.product._id}
                  className="bg-white rounded-xl shadow-md p-5 flex flex-col sm:flex-row sm:items-center gap-5"
                >

                  {/* Product Image */}
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-28 h-28 object-contain"
                  />

                  {/* Product Information */}
                  <div className="flex-1">

                    <h2 className="text-xl font-semibold">
                      {item.product.name}
                    </h2>

                    <p className="text-blue-600 font-semibold mt-2">
                      ₹{item.product.price}
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 mt-3">

                      <button
                        onClick={() =>
                          handleUpdateQuantity(
                            item.product._id,
                            item.quantity - 1
                          )
                        }
                        disabled={item.quantity <= 1}
                        className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        -
                      </button>

                      <span className="font-medium">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() =>
                          handleUpdateQuantity(
                            item.product._id,
                            item.quantity + 1
                          )
                        }
                        disabled={item.quantity >= item.product.stock}
                        className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        +
                      </button>

                    </div>

                  </div>

                  {/* Subtotal and Remove Button */}
                  <div className="flex flex-col items-start sm:items-end">

                    <p className="font-bold text-lg">
                      ₹{item.product.price * item.quantity}
                    </p>

                    <button
                      onClick={() =>
                        handleRemoveItem(item.product._id)
                      }
                      className="text-red-500 hover:text-red-700 mt-3 cursor-pointer"
                    >
                      Remove
                    </button>

                  </div>

                </div>

              ))}

            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-xl shadow-md p-6 h-fit">

              <h2 className="text-xl font-bold mb-6">
                Order Summary
              </h2>

              <div className="flex justify-between mb-4">
                <span className="text-gray-600">
                  Total Items
                </span>

                <span className="font-medium">
                  {totalItems}
                </span>
              </div>

              <div className="flex justify-between mb-4">
                <span className="text-gray-600">
                  Subtotal
                </span>

                <span className="font-medium">
                  ₹{subtotal}
                </span>
              </div>

              <div className="flex justify-between mb-4">
                <span className="text-gray-600">
                  Shipping
                </span>

                <span className="text-green-600 font-medium">
                  Free
                </span>
              </div>

              <hr className="my-4" />

              <div className="flex justify-between mb-6">
                <span className="font-bold text-lg">
                  Total Amount
                </span>

                <span className="font-bold text-lg">
                  ₹{subtotal}
                </span>
              </div>

              <button
                onClick={() => navigate("/checkout")}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition cursor-pointer"
              >
                Proceed to Checkout
              </button>

            </div>

          </div>

        )}

      </div>

    </div>

  );

}
