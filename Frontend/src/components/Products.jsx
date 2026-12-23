import { useState , useEffect } from "react"
import api from "../services/axiosInstance.js"
import { useAuth } from "../context/AuthContext.jsx"
import { useNavigate } from "react-router-dom"

export default function Products()
{

     const [ categories , setCategories ] = useState([])
     const [loadingCategories , setLoadingCategories ] = useState(true)
     const [selectedCategory , setSelectedCategory] = useState("all")

     const [ products , setProducts] = useState([])
     const [ loadingProducts , setLoadingProducts ] = useState(true)

     const { user , loading } = useAuth()

     const navigate = useNavigate()

     useEffect(() =>{

      async function fetchCategories()
      {
             try
             {
                   const response = await api.get("/api/categories")

                   setCategories(response.data.categories)
             }
             catch(err)
             {
                    console.log(err.response?.data?.message || "Failed to fetch categories")
             }
             finally
             {
                    setLoadingCategories(false)
             }

             
      }

        fetchCategories()
     },[])

     useEffect(() =>{
          
           async function fetchProducts()
           {
                  try
                  {
                       setLoadingProducts(true)

                       let url = "/api/products"

                       if(selectedCategory !== "all")
                       {
                           url += `?category=${selectedCategory}`
                       }

                       const response = await api.get(url)

                       setProducts(response.data.products)
                  }
                  catch(err)
                  {
                         console.log(err.response?.data?.message || "Failed to fetch products")
                  }
                  finally
                  {
                         setLoadingProducts(false)
                  }
           }

           fetchProducts()
     },[selectedCategory])

      return (
    <div className="w-full bg-gray-100 px-6 py-4 shadow-sm">

        <nav className="flex flex-wrap items-center gap-x-8 gap-y-3">

          <span
    onClick={() => setSelectedCategory("all")}
    className={`cursor-pointer font-semibold transition hover:text-blue-400 ${
        selectedCategory === "all"
        ? "text-blue-400"
        : "text-gray-600"
    }`}
>
    All Products
</span>

            {categories.map((category) => (
              <span
    key={category._id}
    onClick={() => setSelectedCategory(category._id)}
    className={`cursor-pointer font-medium transition hover:text-blue-400 ${
        selectedCategory === category._id
        ? "text-blue-400"
        : "text-gray-600"
    }`}
>
    {category.name}
</span>
            ))}

        </nav>
        
        <div className="px-6 py-8">

  <h2 className="mb-6 text-2xl font-bold text-gray-800">
    {selectedCategory === "all"
      ? "All Products"
      : categories.find(
          (category) => category._id === selectedCategory
        )?.name}
  </h2>

  {loadingProducts ? (
    <p>Loading products...</p>
  ) : products.length === 0 ? (
    <p className="text-gray-500">
      No products found in this category.
    </p>
  ) : (

    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 cursor-pointer">

      {products.map((product) => (

        <div onClick={() => {
                
          if(loading)
          {
              return
          }
          if(!user)
          {
               alert("User not logged in. Please login first.")
               return
          }
          if(user?.role === "SELLER")
          {
                alert("You are logged in as a Seller. Please try with a Customer account.")
                return
          }
          navigate(`/product/${product._id}`)
        }}
          key={product._id}
          className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
        >

          <img
            src={product.images[0]}
            alt={product.name}
            className="h-52 w-full object-cover"
          />

          <div className="p-4">

            <h3 className="font-semibold text-gray-800">
              {product.name}
            </h3>

            <p className="mt-2 text-lg font-bold text-blue-600">
              ₹{product.price}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {product.category.name}
            </p>

          </div>

        </div>

      ))}

    </div>

  )}

</div>


    </div>
);

      
        
}