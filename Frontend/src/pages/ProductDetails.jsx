
import { useState, useEffect } from "react";
import { useParams , useNavigate} from "react-router-dom";
import api from "../services/axiosInstance.js";


export default function ProductDetails() {

  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  const navigate = useNavigate();

  useEffect(() => {

    async function fetchProduct() {
      try {
        const response = await api.get(`/api/product/${id}`);
        setProduct(response.data.product);
      }
      catch (err) {
        setError(err.response?.data?.message || "Failed to fetch product");
      }
      finally {
        setLoading(false);
      }
    }

    fetchProduct();

  }, [id]);

  async function handleAddToCart() {
    try {
      setAddingToCart(true);
      setCartMessage("");

      const response = await api.post("/api/cart/add", {
        productId: product._id,
        quantity: quantity
      });

      setCartMessage(response.data.message);

    } catch (err) {
      setCartMessage(
        err.response?.data?.message || "Failed to add product to cart"
      );
    } finally {
      setAddingToCart(false);
    }
  }
 
  function handleBuyNow() {

  navigate("/checkout", {
    state: {
      product: product,
      quantity: quantity
    }
  });

}
  if (loading) {
    return <p className="text-center mt-10">Loading product...</p>;
  }

  if (error) {
    return <p className="text-center mt-10 text-red-500">{error}</p>;
  }

  if (!product) {
    return <p className="text-center mt-10">Product not found</p>;
  }

  return (

    <div className="min-h-screen bg-gray-100 py-10 px-4">

      {/* Main Product Container */}
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center">

        {/* Product Image Slider */}
        <div className="w-full flex flex-col items-center">

          <img
            src={product.images[currentImageIndex]}
            alt={product.name}
            className="w-full max-w-3xl h-[450px] object-contain rounded-lg"
          />

          {product.images.length > 1 && (

            <div className="flex gap-4 mt-5">

              <button
                onClick={() => {
                  setCurrentImageIndex((prev) =>
                    prev === 0 ? product.images.length - 1 : prev - 1
                  );
                }}
                className="bg-gray-200 px-5 py-2 rounded-lg hover:bg-gray-300 cursor-pointer"
              >
                Previous
              </button>

              <button
                onClick={() => {
                  setCurrentImageIndex((prev) =>
                    prev === product.images.length - 1 ? 0 : prev + 1
                  );
                }}
                className="bg-blue-500 text-white px-5 py-2 rounded-lg hover:bg-blue-600 cursor-pointer"
              >
                Next
              </button>

            </div>

          )}

        </div>

        {/* Product Information */}
        <div className="w-full mt-8 border-t border-gray-200 pt-6 flex flex-col items-center">

          <h1 className="text-3xl font-bold text-center mb-4">
            {product.name}
          </h1>

          <p className="text-2xl font-semibold text-blue-600 mb-4">
            ₹{product.price}
          </p>

          <p className="text-gray-600 text-center mb-5 max-w-2xl">
            {product.description}
          </p>

          <p className="mb-2">
            Category: {product.category?.name}
          </p>

          <p>
            Stock: {product.stock}
          </p>

          {/* Quantity Selector */}
          <div className="mt-7 flex items-center gap-4">

            <p className="font-semibold">Quantity:</p>

            <div className="flex items-center border rounded-lg">

              <button
                onClick={() => {
                  setQuantity((prev) => Math.max(1, prev - 1));
                }}
                disabled={quantity <= 1 || product.stock === 0}
                className="px-4 py-2 disabled:opacity-40 cursor-pointer"
              >
                -
              </button>

              <span className="px-4 py-2 border-x">
                {quantity}
              </span>

              <button
                onClick={() => {
                  setQuantity((prev) =>
                    Math.min(product.stock, prev + 1)
                  );
                }}
                disabled={quantity >= product.stock || product.stock === 0}
                className="px-4 py-2 disabled:opacity-40 cursor-pointer"
              >
                +
              </button>

            </div>

          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-center gap-4 mt-7">

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || addingToCart}
              className="bg-yellow-400 text-black px-8 py-3 rounded-lg hover:bg-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer font-semibold"
            >
              {addingToCart ? "Adding..." : "Add to Cart"}
            </button>

            <button
  onClick={handleBuyNow}
  disabled={product.stock === 0}
  className="bg-blue-500 text-white px-8 py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer font-semibold"
>
  Buy Now
</button>
          </div>

          {/* Cart Message */}
          {cartMessage && (
            <p className="text-center mt-3 font-medium">
              {cartMessage}
            </p>
          )}

          {/* Out of Stock Message */}
          {product.stock === 0 && (
            <p className="text-red-500 font-semibold mt-4">
              Out of Stock
            </p>
          )}

        </div>

      </div>

    </div>

  );
}
