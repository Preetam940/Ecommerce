import userModel from "../models/user.model.js"

async function sellerMiddleware(req,res,next)
{
       try
       {
            const user = await userModel.findById(req.user._id)

            if(!user)
            {
                   return res.status(404).json({
                        message : "user not found"
                   })
            }

            if(!user.isEmailVerified)
            {
                   return res.status(403).json({
                      message : "email is not verified"
                   })
            }

            if(user.role !== "SELLER")
            {
                   return res.status(403).json({
                       message : "user must be a seller"
                   })
            }

            if(user.sellerStatus !== "APPROVED")
            {
                  return res.status(403).json({
                      message : "seller not approved"
                  })
            }

            next()

       }
       catch(err)
       {
              return res.status(500).json({
                 message : "Internal server error"
              })
       }
}

export default sellerMiddleware