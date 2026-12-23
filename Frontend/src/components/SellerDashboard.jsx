import { useState, useEffect, useRef } from "react";
import api from "../services/axiosInstance.js";

export default function SellerDashboard() {
  const [activeTab, setActiveTab] = useState("addProduct");

  const [categories, setCategories] = useState([]);

  const [error, setError] = useState("");

  const [loadingCategories, setLoadingCategories] = useState(true);

  const [images, setImages] = useState([]);

  const [imageError, setImageError] = useState("");

  const [previewUrls, setPreviewUrls] = useState([]);

  const [productData, setProductData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
  });

  const [formError, setFormError] = useState("");

  const [uploadedImageUrls, setUploadedImageUrls] = useState([]);

  const [success, setSuccess] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const imageInputRef = useRef(null);

  const [myProducts, setMyProducts] = useState([]);

  const [loadingProducts, setLoadingProducts] = useState(false);

  const [editingProduct, setEditingProduct] = useState(null);

  const [existingImages, setExistingImages] = useState([]);
  function removeImages(indexToRemove) {
    setImages((prev) =>
      prev.filter((img, index) => {
        return indexToRemove !== index;
      }),
    );
  }

  function removeExistingImage(index) {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setFormError("");
    setSuccess("");

    if (!productData.name.trim()) {
      setFormError("Product name is required");
      return;
    }

    if (!productData.description.trim()) {
      setFormError("Product description is required");
      return;
    }

    if (!productData.price.trim()) {
      setFormError("Price can't be empty");
      return;
    }

    if (
      !Number.isFinite(Number(productData.price.trim())) ||
      Number(productData.price.trim()) <= 0
    ) {
      setFormError("Product price must be greater than zero");
      return;
    }

    if (!productData.stock.trim()) {
      setFormError("Stock can't be empty");
      return;
    }
    if (Number(productData.stock.trim()) < 0) {
      setFormError("Stock cannot be negative");
      return;
    }

    if (!Number.isInteger(Number(productData.stock.trim()))) {
      setFormError("Stock must be an integer value");
      return;
    }

    if (!productData.category) {
      setFormError("Please select a category");
      return;
    }

    if (images.length === 0 && existingImages.length === 0) {
      setFormError("Please select at least one product image");
      return;
    }
    const formData = new FormData();

    images.forEach((image) => {
      formData.append("images", image);
    });

    setUploadedImageUrls([]);
    setImageError("");
    setIsSubmitting(true);

    try {
      let newImageUrls = [];

      // Step 1: Agar new images select ki hain tabhi upload karo
      if (images.length > 0) {
        const response = await api.post(
          "/api/products/upload-images",
          formData,
        );

        newImageUrls = response.data.images.map((img) => img.url);

        setUploadedImageUrls(newImageUrls);
      }

      // Step 2: Existing aur new images ko combine karo
      const finalImages = [...existingImages, ...newImageUrls];

      // Step 3: Product data prepare karo
      const mergedData = {
        ...productData,
        price: Number(productData.price),
        stock: Number(productData.stock),
        images: finalImages,
      };

      // Step 4: Create ya Update API call karo
      if (editingProduct) {
        await api.patch(
          `/api/update-product/${editingProduct._id}`,
          mergedData,
        );

        setSuccess("Product updated successfully");
      } else {
        await api.post("/api/createProduct", mergedData);

        setSuccess("Product created successfully");
      }

      // Step 5: Form reset karo
      setProductData({
        name: "",
        description: "",
        price: "",
        stock: "",
        category: "",
      });

      setImages([]);
      setExistingImages([]);
      setUploadedImageUrls([]);
      setEditingProduct(null);

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }

      // Step 6: My Products list refresh karo
      if (activeTab === "myProducts") {
        await getMyProducts();
      }
    } catch (err) {
      setFormError(err.response?.data?.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await api.get("/api/categories");
        setCategories(response.data.categories);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch categories");
      } finally {
        setLoadingCategories(false);
      }
    }

    fetchCategories();
  }, []);

  useEffect(() => {
    const urls = images.map((img) => {
      return URL.createObjectURL(img);
    });

    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [images]);

  async function getMyProducts() {
    setError("");
    setLoadingProducts(true);
    try {
      const response = await api.get("/api/products/my-products");

      setMyProducts(response.data.products);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch products");
    } finally {
      setLoadingProducts(false);
    }
  }

  useEffect(() => {

    setSuccess("")
    if (activeTab === "myProducts") {
      getMyProducts();
    }
  }, [activeTab]);

  useEffect(() => {
    if (editingProduct) {
      setProductData({
        name: editingProduct.name,
        description: editingProduct.description,
        price: String(editingProduct.price),
        stock: String(editingProduct.stock),
        category: editingProduct.category?._id || "",
      });
      setExistingImages(editingProduct.images || []);
    }
  }, [editingProduct]);


  async function handleDelete(productId)
  {
         try 
         {
             await api.delete(`/api/delete-product/${productId}`)

             setMyProducts(prev => prev.filter(product => product._id !== productId))
            
             setSuccess("Product deleted successfully")

         }
         catch(err)
         {
                setError(err.response?.data?.message || "Failed to delete product")
         }
  }

  return (
    <>
      <div className="flex gap-4 border-b border-gray-200 bg-white px-6 py-4 shadow-sm">
        <button
          onClick={() => setActiveTab("addProduct")}
          className={
            activeTab === "addProduct"
              ? "rounded-lg bg-blue-400 px-6 py-3 font-medium text-white shadow-sm transition hover:bg-blue-500 cursor-pointer"
              : "cursor-pointer rounded-lg px-6 py-3 font-medium text-gray-600 transition hover:bg-blue-50 hover:text-blue-500"
          }
        >
          <i className="ri-add-circle-line mr-2"></i>
          Add Product
        </button>

        <button
          onClick={() => setActiveTab("myProducts")}
          className={
            activeTab === "myProducts"
              ? "cursor-pointer rounded-lg bg-blue-400 px-6 py-3 font-medium text-white shadow-sm transition hover:bg-blue-500"
              : "cursor-pointer rounded-lg px-6 py-3 font-medium text-gray-600 transition hover:bg-blue-50 hover:text-blue-500"
          }
        >
          <i className="ri-shopping-bag-3-line mr-2"></i>
          My Products
        </button>
      </div>
      {activeTab === "addProduct" ? (
        <div className="mx-auto max-w-3xl rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-2xl font-semibold text-gray-800">
            {editingProduct ? "Edit Product" : "Add New Product"}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2 ">
              <label
                htmlFor="name"
                className="text-sm font-medium text-gray-700"
              >
                Product Name
              </label>
              <input
                type="text"
                value={productData.name}
                onChange={(e) => {
                  setProductData({
                    ...productData,
                    name: e.target.value,
                  });
                }}
                id="name"
                placeholder="Enter product name"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-col gap-2 ">
              <label
                htmlFor="description"
                className="text-sm font-medium text-gray-700"
              >
                Description
              </label>
              <textarea
                value={productData.description}
                onChange={(e) => {
                  setProductData({
                    ...productData,
                    description: e.target.value,
                  });
                }}
                id="description"
                placeholder="Enter product description"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="price"
                  className="text-sm font-medium text-gray-700"
                >
                  Price (₹)
                </label>
                <input
                  value={productData.price}
                  onChange={(e) => {
                    setProductData({
                      ...productData,
                      price: e.target.value,
                    });
                  }}
                  type="number"
                  id="price"
                  placeholder="Enter product price"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="stock"
                  className="text-sm font-medium text-gray-700"
                >
                  Stock
                </label>
                <input
                  value={productData.stock}
                  onChange={(e) => {
                    setProductData({
                      ...productData,
                      stock: e.target.value,
                    });
                  }}
                  type="number"
                  id="stock"
                  placeholder="Enter available stock"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="category"
                className="text-sm font-medium text-gray-700"
              >
                Category
              </label>

              <select
                value={productData.category}
                onChange={(e) => {
                  setProductData({
                    ...productData,
                    category: e.target.value,
                  });
                }}
                id="category"
                disabled={loadingCategories}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  {loadingCategories
                    ? "Loading categories..."
                    : "Select Category"}
                </option>

                {!loadingCategories &&
                  categories.map((category) => (
                    <option value={category._id} key={category._id}>
                      {category.name}
                    </option>
                  ))}
              </select>
            </div>
            {error && <p className="text-red-500">{error}</p>}

            <div className="flex flex-col gap-2">
              <label
                htmlFor="images"
                className="text-sm font-medium text-gray-700"
              >
                Product Images
              </label>

              <input
                ref={imageInputRef}
                onChange={(e) => {
                  const newFiles = Array.from(e.target.files);

                  const allowedTypes = [
                    "image/jpeg",
                    "image/png",
                    "image/webp",
                  ];

                  const validFiles = newFiles.filter((file) => {
                    return allowedTypes.includes(file.type);
                  });

                  const hasInvalidFiles = validFiles.length !== newFiles.length;

                  if (hasInvalidFiles) {
                    setImageError("Some images have invalid format");
                  } else {
                    setImageError("");
                  }
                  if (
                    images.length + validFiles.length + existingImages.length >
                    5
                  ) {
                    setImageError("Maximum 5 images allowed");
                    e.target.value = "";
                    return;
                  }

                  setImages((prev) => [...prev, ...validFiles]);
                  e.target.value = "";
                }}
                type="file"
                id="images"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="w-fit cursor-pointer rounded-lg border border-gray-300 bg-white p-2 text-sm text-gray-600 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-medium file:text-blue-600 hover:file:bg-blue-100"
              />

              <div className="flex gap-3">
                {existingImages.map((url, index) => (
                  <div key={index} className="relative h-24 w-24">
                    <img
                      src={url}
                      alt=""
                      className="h-full w-full rounded-lg object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeExistingImage(index)}
                      className="absolute right-1 top-1 rounded-full bg-white px-2 text-red-500 shadow"
                    >
                      ×
                    </button>
                  </div>
                ))}

                {previewUrls.map((url, index) => (
                  <div key={index} className="relative h-24 w-24">
                    <img
                      src={url}
                      alt=""
                      className="h-full w-full rounded-lg object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeImages(index)}
                      className=" cursor-pointer absolute right-1 top-1 rounded-full bg-white px-2 text-red-500 shadow"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <p className="text-xs text-gray-500">
                Select up to 5 images (JPEG, PNG, WEBP).
              </p>
              {imageError && (
                <p className="text-sm text-red-500">{imageError}</p>
              )}
            </div>
            {formError && <p className="text-sm text-red-500">{formError}</p>}

            {success && <p className="text-blue-500">{success}</p>}

            <div className="mt-5 flex justify-center">
              <button
                disabled={isSubmitting}
                type="submit"
                className="cursor-pointer mt-5 w-fit rounded-lg bg-blue-400 px-4 py-3 font-medium text-white hover:bg-blue-500"
              >
                {isSubmitting
                  ? editingProduct
                    ? "Updating Product..."
                    : "Creating Product..."
                  : editingProduct
                    ? "Update Product"
                    : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div>
          {success && <div className="text-blue-500">{success}</div>}
          {loadingProducts ? (
            <p>Loading products...</p>
          ) : myProducts.length === 0 ? (
            <p>No products found</p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">
              {myProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  {/* Product Image */}
                  <div className="h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {product.images?.[0] && (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-semibold text-gray-800">
                      {product.name}
                    </h3>

                    <p className="mt-1 font-medium text-blue-600">
                      ₹{product.price}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                      Stock: {product.stock}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                      Category: {product.category?.name || "N/A"}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex shrink-0 flex-col justify-center gap-2">
                    <button
                      onClick={() => setEditingProduct(product)}
                      type="button"
                      className="cursor-pointer rounded-lg bg-blue-400 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
                    >
                      Edit
                    </button>

                    <button onClick={() => handleDelete(product._id)}
                      type="button"
                      className="cursor-pointer rounded-lg bg-red-400 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
