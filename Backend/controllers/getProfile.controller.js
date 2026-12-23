import userModel from "../models/user.model.js"
async function getMeController(req,res)
{
         try 
         {
               
              const userId = req.user._id

              const user = await userModel.findById(userId)

              if(!user)
              {
                   return res.status(404).json({
                     message : "user not found"
                   })
              }
             
              return res.status(200).json({
                   message : "User details fetched successfully",
                   user : {
                   name : user.name,
                   email : user.email,
                   role : user.role,
                   isEmailVerified : user.isEmailVerified
                   }
              })
              
         }
         catch(err)
         {
                 return res.status(500).json({
                      message : "Internal server error"
                 })
         }
}

export default getMeController