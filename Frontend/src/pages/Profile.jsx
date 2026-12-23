import { useEffect, useState } from "react";
import api from "../services/axiosInstance.js"

export default function Profile()
{
         const [ user , setUser ] = useState(null);

         const [loading , setLoading ] = useState(true)

         const [ error , setError ] = useState("");

    async function fetchProfile()
       {
        try 
        {
             const response = await api.get("/api/auth/me")
             setUser(response.data.user)
        }
        catch(err)
        {
                setError(err.response?.data?.message || "something went wrong")
        }
        finally{
                setLoading(false)
        }
    }
            useEffect( ()=>  {
               
                 fetchProfile()
         },[])

        
         if(loading)
         {
               return <p className="text-center text-lg font-medium text-gray-600 mt-10">Loading Profile... </p>
         }

         if(error)
         {
            return <p className="text-center text-red-600 bg-red-50 p-4 rounded-lg mt-10 max-w-md mx-auto">{error}</p>
         }

         if(!user)
         {
               return <p className="text-center text-gray-500 text-lg font-medium mt-10">User details not available</p>
         }
        
return (
 <>
  <div className="min-h-screen bg-gray-100 py-12 px-4">

    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">

      {/* Profile Header */}
      <div className="bg-blue-400 text-white p-8">

        <h1 className="text-2xl font-bold mb-6">
          My Account
        </h1>

        <div className="flex items-center gap-5">

          <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center text-3xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2 className="text-2xl font-semibold">
              {user.name}
            </h2>

            <p className="text-blue-200 mt-1">
              {user.role}
            </p>

            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm ${
              user.isEmailVerified
                ? "bg-green-500"
                : "bg-red-500"
            }`}>
              {user.isEmailVerified
                ? "Email Verified"
                : "Email Not Verified"}
            </span>
          </div>

        </div>
      </div>

      {/* Personal Information */}
      <div className="p-8">

        <h2 className="text-xl font-bold text-gray-800 mb-6">
          Personal Information
        </h2>

        <div className="space-y-5">

          <div>
            <p className="text-sm text-gray-500">Full Name</p>
            <p className="font-semibold text-gray-800">
              {user.name}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Email Address</p>
            <p className="font-semibold text-gray-800 break-all">
              {user.email}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Account Type</p>
            <p className="font-semibold text-gray-800">
              {user.role}
            </p>
          </div>

          

        </div>

      </div>

    </div>

  </div>
  </>
);

}