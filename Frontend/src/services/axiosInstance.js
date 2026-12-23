import axios from "axios";
import refreshAccessToken from "./authService.js";

const api =  axios.create({
      baseURL : "http://localhost:8000",
      withCredentials : true
})

api.interceptors.response.use(
    (response) =>{
          
           return response
    },
    async (error) =>{
           

        if(error.response?.status === 401 && !error.config._retry)
        {
              error.config._retry = true
              try
              {
               await refreshAccessToken()
               return api(error.config)
              }
               catch(error)
               {
                      return Promise.reject(error)
               }
        }
        return Promise.reject(error)
       
    }
)


export default api 
