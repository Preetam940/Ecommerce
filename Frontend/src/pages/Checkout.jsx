
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../services/axiosInstance.js";
import { openRazorpayCheckout } from "../utils/razorpay.js";

export default function Checkout() {

  const navigate = useNavigate();
  const location = useLocation();

  // Buy Now data
  const checkoutProduct = location.state?.product;
  const checkoutQuantity = location.state?.quantity;

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [placingOrder, setPlacingOrder] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: ""
  });

  // Fetch Checkout Items
  useEffect(() => {

    async function fetchCheckoutItems() {

      try {

        // Direct Buy Now Flow
        if (checkoutProduct) {

          if (
            !checkoutQuantity ||
            checkoutQuantity < 1 ||
            checkoutQuantity > checkoutProduct.stock
          ) {
            setError("Invalid product quantity");
            return;
          }

          setCartItems([
            {
              product: checkoutProduct,
              quantity: checkoutQuantity
            }
          ]);

          return;
        }

        // Normal Cart Checkout Flow
        const response = await api.get("/api/cart");

        const items = response.data.cart.items;

        if (items.length === 0) {
          navigate("/cart");
          return;
        }

        setCartItems(items);

      }
      catch (err) {

        setError(
          err.response?.data?.message ||
          "Failed to fetch checkout items"
        );

      }
      finally {

        setLoading(false);

      }

    }

    fetchCheckoutItems();

  }, [navigate, checkoutProduct, checkoutQuantity]);


  // Handle Input Changes
  function handleChange(e) {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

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


  // Handle Order Submission
  
async function handleSubmit(e) {
  e.preventDefault();

  setError("");

  const phoneRegex = /^[6-9]\d{9}$/;
  const pincodeRegex = /^\d{6}$/;

  if (!phoneRegex.test(formData.phone)) {
    setError("Enter a valid mobile number");
    return;
  }

  if (!pincodeRegex.test(formData.pincode)) {
    setError("Enter a valid 6-digit pincode");
    return;
  }

  try {
    setPlacingOrder(true);

    const paymentData = { ...formData };

    if (checkoutProduct) {
      paymentData.productId = checkoutProduct._id;
      paymentData.quantity = checkoutQuantity;
    }

    const response = await api.post(
      "/api/payment/create-order",
      paymentData
    );

    const { key, order } = response.data;

    await openRazorpayCheckout({
      key,
      amount: order.amount,
      currency: order.currency,
      name: "My Ecommerce Store",
      description: "Order Payment",
      order_id: order.id,

      handler: async function (razorpayResponse) {
        try {
          const verifyResponse = await api.post(
            "/api/payment/verify",
            razorpayResponse
          );

          navigate("/order-success", {
            state: {
              order: verifyResponse.data.order
            }
          });

        } catch (err) {
          setError(
            err.response?.data?.message ||
            "Payment verification failed"
          );

          setPlacingOrder(false);
        }
      },

      onPaymentFailed: function (response) {
        setError(
          response.error?.description ||
          "Payment failed. Please try again."
        );

        setPlacingOrder(false);
      },

      modal: {
        ondismiss: function () {
          setPlacingOrder(false);
        }
      },

      prefill: {
        name: formData.fullName,
        contact: formData.phone
      },

      theme: {
        color: "#3B82F6"
      }
    });

  } catch (err) {
    setError(
      err.response?.data?.message ||
      err.message ||
      "Unable to initiate payment"
    );

    setPlacingOrder(false);
  }
}



  // Loading State
  if (loading) {

    return (
      <p className="text-center mt-10">
        Loading checkout...
      </p>
    );

  }


  // Error State
  if (error && cartItems.length === 0) {

    return (
      <p className="text-center mt-10 text-red-500">
        {error}
      </p>
    );

  }


  return (

    <div className="min-h-screen bg-gray-50 px-4 py-8">

      <div className="max-w-5xl mx-auto">

        <h1 className="text-3xl font-bold mb-8">
          Checkout
        </h1>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >

          {/* Delivery Address */}

          <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-sm">

            <h2 className="text-xl font-semibold mb-6">
              Delivery Address
            </h2>

            <div className="space-y-4">

              {[
                ["fullName", "Full Name"],
                ["phone", "Mobile Number"],
                ["addressLine", "Address"],
                ["city", "City"],
                ["state", "State"],
                ["pincode", "Pincode"]
              ].map(([name, label]) => (

                <div key={name}>

                  <label className="block text-sm font-medium mb-2">
                    {label}
                  </label>

                  <input
                    type="text"
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                    placeholder={`Enter ${label}`}
                  />

                </div>

              ))}

            </div>

            {error && (
              <p className="text-red-600 mt-4">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={placingOrder || cartItems.length === 0}
              className="mt-6 w-full bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {placingOrder ? "Processing...": "Pay Now"}
            </button>

          </div>


          {/* Order Summary */}

          <div className="bg-white p-6 rounded-xl shadow-sm h-fit">

            <h2 className="text-xl font-semibold mb-5">
              Order Summary
            </h2>

            <div className="space-y-4">

              {cartItems.map((item) => (

                <div
                  key={item.product._id}
                  className="flex gap-3 items-center"
                >

                  <img
                    src={item.product.images?.[0]}
                    alt={item.product.name}
                    className="w-16 h-16 object-contain"
                  />

                  <div className="flex-1">

                    <h3 className="font-medium text-sm">
                      {item.product.name}
                    </h3>

                    <p className="text-gray-500 text-sm">
                      Qty: {item.quantity}
                    </p>

                    <p className="font-semibold text-sm">
                      ₹{item.product.price * item.quantity}
                    </p>

                  </div>

                </div>

              ))}

            </div>

            <hr className="my-5" />

            <div className="flex justify-between mb-3">
              <span className="text-gray-600">
                Total Items
              </span>

              <span>{totalItems}</span>
            </div>

            <div className="flex justify-between mb-3">
              <span className="text-gray-600">
                Subtotal
              </span>

              <span>₹{subtotal}</span>
            </div>

            <div className="flex justify-between mb-3">
              <span className="text-gray-600">
                Shipping
              </span>

              <span className="text-green-600">
                Free
              </span>
            </div>

            <hr className="my-4" />

            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>₹{subtotal}</span>
            </div>

          </div>

        </form>

      </div>

    </div>

  );

}
