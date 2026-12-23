import { useState } from "react"
import validator from "validator"
import { Link , useNavigate } from "react-router-dom"
import axios from "axios"
export default function ForgotPassword()
{
      const [email , setEmail] = useState("")
      const [success , setSuccess] = useState("")
      const [error , setError ] = useState("")

      const navigate = useNavigate()

      function changeHandler(e)
      {
              setEmail(e.target.value)
              setError("")
              setSuccess("")
      }

      async function handleSubmit(e)
      {
              e.preventDefault()

              if(!email.trim())
              {
                   setError("Email cannot be empty")
                   return 
              }
              
              if(!validator.isEmail(email))
              {
                   setError("Email incorrect format")
                   return
              }
              try 
              {
                   const response = await axios.post("http://localhost:8000/api/auth/forgot-password",{
                    email : email.trim().toLowerCase()
                   })

                   setSuccess(response.data.message)
                   setError("")
                   navigate("/verify-reset-otp",{
                       state : { email : email.trim().toLowerCase()}
                   })
                   
              }
              catch(err)
              {
                  setSuccess("")
                    if(err.response?.status === 403)
                    {
                            setError(err.response.data.message)
                    }
                    else if(err.response)
                    {
                            setError(err.response.data.message || "request failed")
                    }
                    else{
                          setError("Network error. Please try again.")
                    }
              }
      }
       
        return (
              
              <form onSubmit={handleSubmit} className="mx-auto mt-10 flex w-full max-w-sm flex-col gap-4 rounded-lg bg-white p-6 shadow-md">

            <h2 className="text-center text-2xl font-semibold text-gray-800">
                Forgot Password
            </h2>

            <p className="text-center text-sm text-gray-500">
                Enter your registered email address to reset your password.
            </p>

            <div className="flex flex-col gap-1">
                <label htmlFor="email" className="text-sm font-medium text-gray-700">
                    Email
                </label>

                <input
                    type="email"
                    id="email"
                    name="email"
                    value={email}
                    onChange={changeHandler}
                    placeholder="Enter your email"
                    className="rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
            </div>

             {error && <p className="text-red-500">{error}</p>}
             {success && <p className="text-blue-500">{success}</p>}

            <button
                type="submit"
                className="mt-2 cursor-pointer rounded-md bg-blue-400 px-4 py-2 font-medium text-white transition hover:bg-blue-500"
            >
                Send OTP
            </button>

            <Link
                to="/login"
                className="text-center text-sm text-blue-500 hover:text-blue-700"
            >
                Back to Login
            </Link>

        </form>

               
        )
}