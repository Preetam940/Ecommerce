import {Link } from "react-router-dom"
import e1 from "../assets/e1.jpg"
import shirts from "../assets/shirts.jpg"
import tshirts from "../assets/tshirts.jpg"
import jeans from "../assets/jeans.jpg"
import shoes from "../assets/shoes.jpg"
import { useAuth } from "../context/AuthContext.jsx"
export default function Home()
{

   const categories = [
    {
      name: "Shirts",
      image: shirts
    },
    {
      name: "T-Shirts",
      image: tshirts
    },
    {
      name: "Jeans",
      image: jeans
    },
    {
      name: "Shoes",
      image: shoes
    }
  ];

  const { loading , user } = useAuth()
         return ( <>
<section className="relative h-96 flex items-center justify-center text-center transition-opacity duration-300 opacity-50 hover:opacity-100">
  <img src={e1} alt="Shop banner" className="absolute inset-0 w-full h-full object-cover" />
  <div className="absolute inset-0 bg-black/40" />
  <div className="relative text-white p-6">
    <h1 className="text-5xl font-bold mb-3">Shop Everyday Essentials</h1>
    <p className="text-xl mb-6">Free shipping on orders over ₹999</p>
    <Link to="/products" className="bg-amber-500 hover:bg-amber-600 px-6 py-3 rounded-lg font-semibold">
      Shop Now
    </Link>
  </div>
</section>
 <section className="py-12 px-6 md:px-12">

        <h2 className="text-3xl font-bold text-center mb-8">
          Shop by Category
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {categories.map((category, index) => (

            <Link
              to="/products"
              key={index}
              className="group rounded-xl overflow-hidden shadow-md hover:shadow-xl transition duration-300"
            >

              <div className="h-64 overflow-hidden">

                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                />

              </div>

              <div className="p-4 text-center">

                <h3 className="text-xl font-semibold">
                  {category.name}
                </h3>

                <p className="text-gray-500 mt-1">
                  Explore Collection
                </p>

              </div>

            </Link>

          ))}

        </div>

      </section>


      {/* Footer */}

      <footer className="bg-gray-900 text-white pt-10 pb-6 px-6 md:px-12">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* About */}

          <div>

            <h2 className="text-2xl font-bold mb-4">
              MyStore
            </h2>

            <p className="text-gray-400 leading-6">
              Your one-stop destination for everyday fashion
              and lifestyle essentials. Shop your favourites
              at great prices.
            </p>

          </div>


          {/* Quick Links */}

          <div>

            <h3 className="text-lg font-semibold mb-4">
              Quick Links
            </h3>

            <ul className="space-y-2 text-gray-400">

              <li>
                <Link to="/" className="hover:text-amber-400">
                  Home
                </Link>
              </li>

              <li>
                <Link to="/products" className="hover:text-amber-400">
                  Products
                </Link>
              </li>
  {!loading && !user  &&   <>  <li>
                <Link to="/login" className="hover:text-amber-400">
                  Login
                </Link>
              </li>

              <li>
                <Link to="/register" className="hover:text-amber-400">
                  Register
                </Link>
              </li>  </>}
            
            </ul>

          </div>


          {/* Customer Support */}

          <div>

            <h3 className="text-lg font-semibold mb-4">
              Customer Support
            </h3>

            <ul className="space-y-2 text-gray-400">

              <li>Contact Us</li>
              <li>FAQs</li>
              <li>Shipping Policy</li>
              <li>Return Policy</li>

            </ul>

          </div>


          {/* Contact */}

          <div>

            <h3 className="text-lg font-semibold mb-4">
              Get in Touch
            </h3>

            <p className="text-gray-400 mb-2">
              Email: support@mystore.com
            </p>

            <p className="text-gray-400">
              India
            </p>

          </div>

        </div>


        <div className="border-t border-gray-700 mt-10 pt-5 text-center text-gray-400">

          <p>
            © {new Date().getFullYear()} MyStore. All rights reserved.
          </p>

        </div>

      </footer>

    
    </>
         )
}