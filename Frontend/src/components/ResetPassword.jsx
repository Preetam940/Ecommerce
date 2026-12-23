import { useState  } from "react";
import axios from "axios";
import validator from "validator"
import { useNavigate } from "react-router-dom";


export default function ResetPassword()
{

    const [newPassword , setNewPassword] = useState("")
    const [error , setError ] = useState("")
    const [success , setSuccess ] = useState("")
     const [ loading , setLoading ] = useState(false)

     const navigate = useNavigate()

    
    function onChangeHandler(e)
    {
            
            setNewPassword(e.target.value)

          setError("")
           setSuccess("")
    }

   async function submitHandler(e)
    {

          e.preventDefault()

             if(!newPassword.trim())
            {
                  setError("Password is required")
                  return
            }

           const PasswordValidationcheck = validator.isStrongPassword(newPassword,{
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
                    const response = await axios.post("http://localhost:8000/api/auth/reset-password",{
                          newPassword : newPassword
                    },{ withCredentials : true})

                    setSuccess(response.data.message)

                     setTimeout(() => {
                                navigate("/login")
                            },1000)
             }
             catch(err)
             {
                     if(err.response)
                         {
                              setError(err.response.data.message || "request failed")
                         }
                         else{
                              setError("Network error. Please try again.")
                         }
             }
             finally{
                   setLoading(false)
             }
    }
    
               
        return (
<form onSubmit={submitHandler}>
  <div className="flex min-h-[80vh] items-center justify-center px-4">
    <div className="flex w-full max-w-md flex-col gap-5 rounded-xl bg-white p-8 shadow-lg">

      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800">
          Reset Password
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Enter your new password below.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="newPassword"
          className="text-sm font-medium text-gray-700"
        >
          New Password
        </label>

        <input disabled={loading}
          type="password"
          id="newPassword"
          name="newPassword"
          value={newPassword}
          onChange={onChangeHandler}
          placeholder="Enter your new password"
          className="w-full rounded-md border border-gray-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        />
      </div>
        {error && <p className="text-red-500">{error}</p>}
        {success && <p className="text-blue-500">{success}</p>}

      <button disabled= {loading || Boolean(success)}
        type="submit"
        className="w-full rounded-md bg-blue-500 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-600"
      >
        Reset Password
      </button>

    </div>
  </div>
  </form>
);
       
}

