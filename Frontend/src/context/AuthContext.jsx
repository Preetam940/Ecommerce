import { createContext , useContext, useState , useEffect} from "react";
import api from "../services/axiosInstance.js"

export const AuthContext = createContext()

export function AuthProvider({ children })
{
           const [user , setUser ] = useState(null)

           const [loading , setLoading ] = useState(true)


           useEffect( () =>{

               async function checkAuth()
               {
                 try{
                   const response = await api.get("/api/auth/me")

                   setUser(response.data.user)
                 }
                 catch(err)
                 {
                          setUser(null)
                 }
                 finally{
                          
                    setLoading(false)
                 }
               }

               checkAuth()
           },[])

           async  function logout()
            {
                 try 
                 {
                     await api.post("/api/auth/logout")
                     setUser(null)
                 }
                catch(err)
                 {
                       console.log("Logout failed",err);
                       
                 }
            }

           return (
             <AuthContext.Provider value={{ user , setUser,  loading , logout }}>
               {children}
             </AuthContext.Provider >
           )
}


export function useAuth()
{
      return useContext(AuthContext)
}