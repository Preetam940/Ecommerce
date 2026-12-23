import { useState } from "react"
import validator from "validator"
import api from "../services/axiosInstance.js"
import { useNavigate } from "react-router-dom"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext.jsx"
export default function Login()
{
     
      const [ formData , setFormData ] = useState({
           email : "",
           password : ""
      })

      const [error , setError] = useState("")

      const [success , setSuccess] = useState("")

      const [ loading , setLoading ] = useState(false)
      
      const navigate = useNavigate()

      const { setUser } = useAuth()

      function handleChange(e)
      {
           setFormData(prev => ({
               
                ...prev,
               [e.target.name ] : e.target.value
           }))

           setError("")
           setSuccess("")
      }

      async function handleSubmit(e)
      {
            e.preventDefault()
            
          

            if(!formData.email.trim())
            {
                  setError("Email is required")
                  return 
            }

            if(!formData.password.trim())
            {
                  setError("Password is required")
                  return
            }
            if(!validator.isEmail(formData.email))
            {
                  setError("Please enter a valid email")
                  return
            }    
                      setLoading(true)

                    try 
                    {
                           const response = await api.post("/api/auth/login",{
                               email : formData.email,
                               password : formData.password
                           },{ withCredentials : true})

                           const userResponse = await api.get("/api/auth/me")
                           setUser(userResponse.data.user)
                           setSuccess(response.data.message)
                           setTimeout(()=> {
                               navigate("/")
                           },1000)
                         
                    }
                    catch(err)
                    {
                        if(err.response?.status === 403)
                        {
                              setError(err.response.data.message)

                            setTimeout(() => {
                                  navigate("/verify-email",{state:{
                                      email : formData.email
                                  }})
                            }, 1000);
                                 
                        }
                        else if(err.response)
                         {
                              setError(err.response.data.message || "Login failed")
                         }
                         else{
                              setError("Network error. Please try again.")
                         }
                    }
                    finally
                    {
                             setLoading(false)
                    }    
      }
      
       return (
         
         <form className="mx-auto mt-10 flex w-full max-w-sm flex-col gap-4 rounded-lg bg-white p-6 shadow-md" onSubmit={handleSubmit}>
  <div className="flex flex-col gap-1">
    <label htmlFor="customer-email" className="text-sm font-medium text-gray-700">
      Email
    </label>
    <input disabled={loading}
      type="email"
      id="customer-email"
      name="email"
      className="rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
   onChange={handleChange} value={formData.email}/>
  </div>

  <div className="flex flex-col gap-1">
    <label htmlFor="customer-password" className="text-sm font-medium text-gray-700">
      Password
    </label>
    <input disabled={loading}
      type="password"
      id="customer-password"
      name="password"
      className="rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
    onChange={handleChange} value={formData.password}/>
  </div>

  {error && <p className="text-red-500">{error}</p>}
   {success && <p className="text-blue-500">{success}</p>}
   
   <div className="flex justify-end">
     <Link className="text-blue-400" to="/forgot-password">Forgot Password?</Link>
   </div>
   
 
    
  <button disabled= {loading || Boolean(success)}
    type="submit"
    className="mt-2 rounded-md bg-blue-400 px-4 py-2 font-medium text-white transition hover:bg-blue-500 cursor-pointer"
  >
    { loading ? "Logging..." : "Login"}
  </button>
 
</form>
    
       )
}