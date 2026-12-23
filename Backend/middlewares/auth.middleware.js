import tokenBlacklistModel from "../models/accessTokenBlacklist.model.js";
import jwt from "jsonwebtoken"
import hashtoken from "../utils/hashtoken.utils.js";

async function authMiddleware(req,res,next)
{
        try 
        {
                   const accessToken = req.cookies.token

                   if(!accessToken)
                   {
                        return res.status(401).json({
                              message : "Access token missing"
                        })
                   }
                   const decoded = jwt.verify(accessToken,process.env.JWT_SECRET)
                   
                           const hashToken = hashtoken(accessToken)

                           const findtoken = await tokenBlacklistModel.findOne({
                               tokenHash : hashToken
                           })

                           if(findtoken)
                           {
                                  return res.status(401).json({
                                        message : "Unauthorized"
                                  })
                           }
                
                  req.user = decoded
                  next()
        }
        catch(err)
        {

         // this error occurs when the token is expired
        if (err.name === "TokenExpiredError") {
           
            return res.status(401).json({
                  message : "Expired access token"
            })
        } else if (
          err.name === "JsonWebTokenError"
        ) // this error occurs when the token is invalid
        {
             return res.status(401).json({
                  message : "Invalid access token"
             })
        } 

        return res.status(500).json({
              message : "Internal server error"
        })
                 
        }
}

export default authMiddleware