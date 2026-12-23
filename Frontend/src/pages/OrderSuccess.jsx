
import { useLocation, useNavigate } from "react-router-dom";

export default function OrderSuccess() {

  const location = useLocation();
  const navigate = useNavigate();

  const order = location.state?.order;

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-xl font-semibold mb-4">
          Order details not found
        </h2>

        <button
          onClick={() => navigate("/products")}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">

      <div className="bg-white p-8 rounded-xl shadow-md text-center max-w-lg w-full">

        <div className="text-green-500 text-6xl mb-4">
          ✓
        </div>

        <h1 className="text-2xl font-bold mb-3">
          Order Placed Successfully!
        </h1>

        <p className="text-gray-600 mb-6">
          Thank you for your purchase. Your payment has been received.
        </p>

        <div className="bg-gray-50 p-4 rounded-lg text-left mb-6">

          <p className="mb-2">
            <strong>Order ID:</strong> {order._id}
          </p>

          <p className="mb-2">
            <strong>Total Amount:</strong> ₹{order.totalAmount}
          </p>

          <p>
            <strong>Payment Status:</strong>{" "}
            <span className="text-green-600 font-semibold">
              PAID
            </span>
          </p>

        </div>

        <button
          onClick={() => navigate("/products")}
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg"
        >
          Continue Shopping
        </button>

      </div>

    </div>
  );
}
