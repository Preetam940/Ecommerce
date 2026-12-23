import { useState } from "react"
import validator from "validator"
import axios from "axios"
import { useNavigate } from "react-router-dom"
export default function Register({role})
{
     const navigate = useNavigate()
      const [ formData , setFormData ] = useState({
          
           name : "",
           email : "",
           password : ""
      })

      const [error , setError] = useState("")

      const [success , setSuccess] = useState("")

      const [ loading , setLoading ] = useState(false)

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
            
            if(!formData.name.trim())
            {
                 setError("Name is required")
                 return
            }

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
            const name = formData.name.trim()

             if(name.length < 2 || name.length > 50)
                {
                       setError("name must be between 2 to 50 characters long")
                       return
                }

            if(!validator.isEmail(formData.email))
            {
                  setError("Please enter a valid email")
                  return
            }

             const PasswordValidationcheck = validator.isStrongPassword(formData.password,{
                                minLength : 8,
                                maxLength : 64,
                                minLowercase : 1,
                                minUppercase : 1,
                                minNumbers : 1,
                                minSymbols : 1
                            })
            
                            if(!PasswordValidationcheck)
                            {
                                 setError("Weak Password")
                                 return
                            }       
                            
                      setLoading(true)

                    try 
                    {
                       if(role === "CUSTOMER")
                       {
                          const response = await axios.post("http://localhost:8000/api/auth/register/customer",{...formData , name : name},{
                              withCredentials : true
                          })

                          setSuccess(response.data.message)

                         setTimeout(() => {
                                navigate("/verify-email",{
                                state : {
                                     email : response.data.email
                                }
                             })
                            },1000)
                        
                        }
                        else if(role === "SELLER")
                        {
                             const response = await axios.post("http://localhost:8000/api/auth/register/seller",{ ...formData , name : name },{
                                 withCredentials : true
                             })

                              setSuccess(response.data.message)

                            setTimeout(() => {
                                navigate("/verify-email",{
                                state : {
                                     email : response.data.email
                                }
                             })
                            },1000)
                        }

                    }
                    catch(err)
                    {
                         if(err.response)
                         {
                              setError(err.response.data.message || "Registration failed")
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
  <div className="flex flex-col gap-1" >
    <label htmlFor="customer-name" className="text-sm font-medium text-gray-700">
      Name
    </label>
    <input
      type="text"
      id="customer-name"
      name="name"
      className="rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
     value={formData.name} onChange={handleChange} disabled={loading}/>
  </div>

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
  <button disabled= {loading || Boolean(success)}
    type="submit"
    className="mt-2 rounded-md bg-blue-400 px-4 py-2 font-medium text-white transition hover:bg-blue-500 cursor-pointer"
  >
    { loading ? "Registering..." : "Sign up"}
  </button>
</form>
    
       )
}