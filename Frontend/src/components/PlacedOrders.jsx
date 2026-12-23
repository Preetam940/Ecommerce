import { useState, useEffect } from "react";
import api from "../services/axiosInstance.js";
export default function PlacedOrders()
{

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    async function fetchOrders() {
      try {
        const response = await api.get("/api/orders/my-orders");

        setOrders(response.data.orders);

      } catch (err) {
        console.log("Fetch Orders Error:", err);

        setError(
          err.response?.data?.message || "Failed to fetch orders"
        );

      } finally {
        setLoading(false);
      }
    }

    fetchOrders();

  }, []);

  if (loading) {
    return <p className="text-center mt-10">Loading orders...</p>;
  }

  if (error) {
    return <p className="text-center mt-10 text-red-500">{error}</p>;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">

      <h1 className="text-3xl font-bold mb-8">
        My Orders
      </h1>

      {orders.length === 0 ? (

        <p className="text-gray-500 text-center">
          You haven't placed any orders yet.
        </p>

      ) : (

        <div className="space-y-6">

          {orders.map((order) => (

            <div
              key={order._id}
              className="border rounded-lg p-5 shadow-sm"
            >

              <div className="flex justify-between flex-wrap gap-3 mb-4">

                <div>
                  <p className="font-semibold">
                    Order ID: {order._id}
                  </p>

                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-green-600">
                    {order.status}
                  </p>

                  <p className="text-sm">
                    Payment: {order.paymentStatus}
                  </p>
                </div>

              </div>

              <div className="space-y-4">

                {order.items.map((item, index) => (

                  <div
                    key={item._id || index}
                    className="flex items-center gap-4"
                  >

                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded"
                    />

                    <div>
                      <p className="font-medium">{item.name}</p>

                      <p className="text-sm text-gray-500">
                        Quantity: {item.quantity}
                      </p>

                      <p className="text-sm">
                        ₹{item.price}
                      </p>
                    </div>

                  </div>

                ))}

              </div>

              <div className="border-t mt-5 pt-4 text-right">

                <p className="font-bold text-lg">
                  Total: ₹{order.totalAmount}
                </p>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );

}