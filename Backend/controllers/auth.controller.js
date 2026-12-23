import userModel from "../models/user.model.js";
import emailModel from "../models/email.model.js";
import { generateOTP, hashOTP } from "../utils/otp.utils.js";
import sendEmail from "../services/email.service.js";
import hashrefreshtoken from "../utils/hashrefreshtoken.utils.js";
import refreshTokenModel from "../models/refreshToken.model.js";
import hashtoken from "../utils/hashtoken.utils.js";
import tokenBlacklistModel from "../models/accessTokenBlacklist.model.js";
import passwordResetOTPModel from "../models/passwordResetOTP.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import validator from "validator"

async function registerCustomer(req, res) {
  try {
    const { name, email, password } = req.body;
    const existingUser = await userModel.findOne({
      email: email,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already exist",
      });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      name,
      email,
      password: hashPassword,
      role: "CUSTOMER",
    });

    const otp = generateOTP();

    const hashedotp = hashOTP(otp);

    await emailModel.create({
      userId: user._id,
      otpHash: hashedotp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    const emailResult = await sendEmail(
      email,
      "Verify Your Email",
      `<h2>Your verification OTP is ${otp}</h2>
                     <p>This OTP will expire in 5 minutes.</p>`,
    );

    if (!emailResult.success) {
      await emailModel.deleteOne({ userId: user._id });
      await userModel.deleteOne({ _id: user._id });

      return res.status(500).json({
        message: "Registration failed. Unable to send verification email.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      email: user.email,
    });
  } catch (err) {
    console.error("Customer registration error", err);

    // this error occurs when two simultaneous request for the same email occurs for registration of user
    if (err.code === 11000) {
      return res.status(409).json({
        message: "duplicate email request",
      });
    }

    // this error occurs when some field like name is missing and name is required in schema

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: "validation error",
      });
    }

    // this error occurs when mongodb atlas is unavailable or database connection is lost

    if (
      err.name === "MongoServerSelectionError" ||
      err.name === "MongoNetworkError"
    ) {
      return res.status(503).json({
        message: "Service Unavailable",
      });
    }

    if (err.name === "MongoTimeoutError") {
      return res.status(503).json({
        message: "Service temporarily unavailable",
      });
    }

      console.error("REGISTER CUSTOMER ERROR:", err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}



async function registerSeller(req, res) {
  try {
    const { name, email, password } = req.body;
    const existingUser = await userModel.findOne({
      email: email,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already exist",
      });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      name,
      email,
      password: hashPassword,
      role: "SELLER",
      sellerStatus : "APPROVED"
    });

    const otp = generateOTP();

    const hashedotp = hashOTP(otp);

    await emailModel.create({
      userId: user._id,
      otpHash: hashedotp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    const emailResult = await sendEmail(
      email,
      "Verify Your Email",
      `<h2>Your verification OTP is ${otp}</h2>
                     <p>This OTP will expire in 5 minutes.</p>`,
    );

    if (!emailResult.success) {
      await emailModel.deleteOne({ userId: user._id });
      await userModel.deleteOne({ _id: user._id });

      return res.status(500).json({
        message: "Registration failed. Unable to send verification email.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      email: user.email,
    });
  } catch (err) {
    console.error("Seller registration error", err);

    // this error occurs when two simultaneous request for the same email occurs for registration of user
    if (err.code === 11000) {
      return res.status(409).json({
        message: "duplicate email request",
      });
    }

    // this error occurs when some field like name is missing and name is required in schema

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: "validation error",
      });
    }

    // this error occurs when mongodb atlas is unavailable or database connection is lost

    if (
      err.name === "MongoServerSelectionError" ||
      err.name === "MongoNetworkError"
    ) {
      return res.status(503).json({
        message: "Service Unavailable",
      });
    }

    if (err.name === "MongoTimeoutError") {
      return res.status(503).json({
        message: "Service temporarily unavailable",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function verifyEmail(req, res, next) {
  try {
    const { email, otp } = req.body;

    const user = await userModel.findOne({
      email,
    });

    if (!user) {
      return res.status(404).json({
        message: "user not found",
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        message: "Email already verified",
      });
    }

    const otprecord = await emailModel.findOne({
      userId: user._id,
    });

    if (!otprecord) {
      return res.status(404).json({
        message: "OTP not found or expired. Please request a new OTP.",
      });
    }

    if (otprecord.attempts >= 5) {
      return res.status(429).json({
        message: "Maximum attempts exceeded.Request a new OTP",
      });
    }

    if (otprecord.expiresAt < new Date()) {
      return res.status(400).json({
        message: "OTP expired",
      });
    }

    const enteredotphash = hashOTP(otp);

    if (enteredotphash !== otprecord.otpHash) {
      otprecord.attempts += 1;

      await otprecord.save();

      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    user.isEmailVerified = true;
    await user.save();

    await otprecord.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (err) {
    next(err);
  }
}

async function loginUser(req, res) {
  try {
    const { email, password } = req.body;

    const user = await userModel
      .findOne({
        email,
      })
      .select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }
    const hashedPassword = user.password;

    const checkenteredpassword = await bcrypt.compare(password, hashedPassword);

    if (!checkenteredpassword) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

     if (!user.isEmailVerified) {
      return res.status(403).json({
        message: "Please verify your email before login",
      });
    }

    //  access token generation
   const accessToken = jwt.sign(
  {
    _id: user._id,
    role: user.role
  },
  process.env.JWT_SECRET,
  {
    expiresIn: "15m",
  }
);

    //  refresh token generation
    const refreshToken = jwt.sign(
  {
    _id: user._id,
    role: user.role
  },
  process.env.JWT_REFRESH_SECRET,
  {
    expiresIn: "7d"
  }
);

    const hashedRefreshToken = hashrefreshtoken(refreshToken);

    await refreshTokenModel.create({
      userId: user._id,
      tokenHash: hashedRefreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    res.cookie("token", accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function refreshTokenController(req,res)
{
            try
            {
              
                 const refreshToken = req.cookies.refreshToken

                 if(!refreshToken)
                 {
                      return res.status(401).json({
                         message : "Unauthorized"
                      })
                 }
                 const decoded = jwt.verify(refreshToken,process.env.JWT_REFRESH_SECRET)
                 const hashedRefreshToken = hashrefreshtoken(refreshToken)

                 const findtoken = await refreshTokenModel.findOne({
                     tokenHash : hashedRefreshToken,
                     userId : decoded._id
                 })

                 if(!findtoken)
                 {
                        return res.status(401).json({
                             message : "unauthorized"
                        })
                 }
                 
                const newAccessToken = jwt.sign({_id : decoded._id},process.env.JWT_SECRET,{expiresIn : "15m"})

                res.cookie("token",newAccessToken,{
                      
                     httpOnly : true,
                     secure : true,
                     sameSite : "none",
                     maxAge : 15*60*1000
                })

                return res.status(200).json({
                     success : true,
                     message : "Access token refreshed successfully"
                })
            }
            catch(err)
            {
                // this error occurs when the token is expired
              if (err.name === "TokenExpiredError") {

                return res.status(401).json({
                    message : "Refresh token expired"
                })
              } else if (
                err.name === "JsonWebTokenError"
               ) // this error occurs when the token is invalid
               {
                  return res.status(401).json({
                      message : "Invalid refresh token"
                  })
               } 
              return res.status(500).json({
                  message : "Internal server error"
              })
      
      }
}

async function logoutUser(req, res) {
  try {
    const accessToken = req.cookies.token;
    const refreshToken = req.cookies.refreshToken;

    // checking if accessToken exist or not

    if (accessToken) {
      try {
        // verifying the access token signature , expiry.
        const verify = jwt.verify(accessToken, process.env.JWT_SECRET);
        const expiresAt = new Date(verify.exp * 1000);
        const hashedaccesstoken = hashtoken(accessToken);
        await tokenBlacklistModel.create({
              tokenHash : hashedaccesstoken,
              expiresAt : expiresAt
        })
      } catch (err) {
        // this error occurs when the token is expired
        if (err.name === "TokenExpiredError") {
          console.log("Access token expired");
        } else if (
          err.name === "JsonWebTokenError"
        ) // this error occurs when the token is invalid
        {
          console.log("Invalid access token");
        } 
        else{
             throw err;
        }
      }
    }
    if (refreshToken) {
      try {
        const verify = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const hashedrefreshToken = hashrefreshtoken(refreshToken);

        await refreshTokenModel.deleteOne({ tokenHash: hashedrefreshToken }); // we are deleting refreshtoken from the refreshtokenmodel
      } catch (err) {
        if (err.name === "TokenExpiredError") {
          console.log("Refresh token expired");
        } else if (err.name === "JsonWebTokenError") {
          console.log("Invalid refresh token");
        } else {
          throw err;
        }
      }
    }

     res.clearCookie("token",{
            httpOnly : true,
            secure : true,
            sameSite : "none"
     })

     res.clearCookie("refreshToken" , {
          httpOnly : true,
          secure : true,
          sameSite : "none"
     })

     return res.status(200).json({
          message : "logout successful"
     })
  } catch (err) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function resendOTP(req,res)
{
      try 
      {
               const email = req.body.email


               if(!email || typeof(email) !== "string")
               {
                     return res.status(400).json({
                         message : "Valid email required"
                     })
               }
               const normalizedEmail = email.trim().toLowerCase()

               if(!normalizedEmail)
               {
                   return res.status(400).json({
                        message : "email required"
                   })
               }

             const findUser =  await userModel.findOne({
                  email : normalizedEmail
               })

               if(!findUser)
               {
                    return res.status(404).json({
                          message : "user not found"
                    })
               }

               if(findUser.isEmailVerified)
               {
                    return res.status(200).json({
                        message : "email already verified"
                    })
               }

            
                const otp = generateOTP()

                const otpHashed = hashOTP(otp)

                const updatedOTP = await emailModel.findOneAndUpdate({userId : findUser._id},
                        
                     { otpHash : otpHashed , expiresAt :  new Date( Date.now() + 5* 60 * 1000 ) , attempts : 0},
                     {upsert : true , returnDocument : 'after' , runValidators : true }
                 )

            const emailResult = await sendEmail(normalizedEmail,
      "Verify Your Email",
      `<h2>Your verification OTP is ${otp}</h2>
                     <p>This OTP will expire in 5 minutes.</p>`,
    );

    if (!emailResult.success) {
     
      return res.status(500).json({
        message: "Unable to send verification email",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Resent OTP. Please verify your email",
      email: findUser.email,
    });

      }
      catch(err)
      {
         console.error("Resend OTP Error:",err)
              return res.status(500).json({
                  message : "Internal server error"
              })
      }
}

async function forgotPassword(req,res)
{

   try{
        const email = req.body.email
        
        if(!email || typeof(email) !== "string")
        {
             return res.status(400).json({
                message : "Valid email required"
             })
        }
         
        const normalizedEmail = email.trim().toLowerCase()

        const findUser = await userModel.findOne({
            email : normalizedEmail
        })

        if(!findUser)
        {
              return res.status(404).json({
                   message : "user not found"
              })
        }

        if(!findUser.isEmailVerified)
        {
             return res.status(403).json({
                message : "verify your email"
             })
        }

        const otp = generateOTP()
        const otpHashed = hashOTP(otp)

       await passwordResetOTPModel.findOneAndUpdate({
          userId : findUser._id
        },{ otpHash : otpHashed , expiresAt : new Date( Date.now() + 5*60*1000) , attempts : 0}, {upsert : true , returnDocument : 'after',runValidators : true})

      const emailResult = await sendEmail(
      normalizedEmail,
      "OTP for Password reset",
      `<h2>Your OTP is ${otp}</h2>
                     <p>This OTP will expire in 5 minutes.</p>`,
    );

    if (!emailResult.success) {
          
           return res.status(500).json({
                message : "Email not able to send"
           })
    }

    return res.status(200).json({
           
         message : "Email successfully sent"
    })

  }
  catch(err)
  {

     console.error("Forgot Password Error:",err)
          return res.status(500).json({
               message : "Internal server error"
          })
  }
}

async function verifyResetOTP(req,res)
{
     try
     {
        const { email , otp } = req.body

         if(!email || typeof(email) !== "string")
         {
             return res.status(400).json({
                message : "Valid email required"
             })
         }
         
        const normalizedEmail = email.trim().toLowerCase()


        const findRecord = await userModel.findOne({
             email : normalizedEmail
        })

        if(!findRecord)
        {
              return res.status(404).json({
                   message : "user not found"
              })
        }

       const otpRecord = await passwordResetOTPModel.findOne({
          userId : findRecord._id
        })

  if (!otpRecord) {
    return res.status(404).json({
        message: "OTP record not found. Please request a new OTP."
    });
}

        const enteredotphash = hashOTP(otp)
 
       if(otpRecord.attempts >= 5)
       {
            return res.status(429).json({
               message : "Maximum OTP attempts exceeded. Please request a new OTP."
            })
       }


     if(otpRecord.expiresAt <= new Date())
     {
          return res.status(400).json({
               message : "OTP has expired. Please request a new OTP."
          })
     }
        if(enteredotphash != otpRecord.otpHash )
        {
            otpRecord.attempts += 1
            await otpRecord.save()
             return res.status(400).json({
                message : "Invalid OTP"
             })
        }

        const temptoken = jwt.sign({_id : findRecord._id , purpose : "password-reset" },process.env.PASSWORD_SECRET_KEY,{ expiresIn : "10m" })

        await passwordResetOTPModel.deleteOne({
            userId: findRecord._id
          })

        res.cookie("PasswordToken",temptoken,{
            httpOnly : true,
            secure : true,
            sameSite : "none"
        })

        return res.status(200).json({
            success : true,
            message : "OTP verified successfully"
        })
         
      }
      catch(err)
      {
              return res.status(500).json({
                  message : "Internal server error"
              })
      }
      
}

async function resetPassword(req,res)
{
     try 
     {
          const { newPassword } = req.body
          
          const PasswordToken  = req.cookies.PasswordToken

          if(typeof(newPassword) !== "string" || !newPassword.trim())
          {
               return res.status(400).json({
                   message : "Incorrect Password Format"
               })
               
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
                                 return res.status(400).json({
                                     message : "Weak Password"
                                 })
                          }

          if(!PasswordToken)
          {
                return res.status(401).json({
                    message : "Invalid request"
                })
          }
          const verify = jwt.verify(PasswordToken , process.env.PASSWORD_SECRET_KEY)

          if(verify.purpose !== "password-reset")
          {
                return res.status(401).json({
                    message : "Invalid request"
                })
          }

          const user = verify._id

          const findRecord = await userModel.findById(user)

          if(!findRecord)
          {
                return res.status(404).json({
                    message : "user not found"
                })
          }

          const hashed = await bcrypt.hash(newPassword,10)
          findRecord.password = hashed
          await findRecord.save()


         await refreshTokenModel.deleteMany({
              userId : findRecord._id
         })
     
    
         const accessToken = req.cookies.token

        if(accessToken)
        {
          try
          {
          const decoded = jwt.verify(accessToken,process.env.JWT_SECRET)
           const tokenhash = hashtoken(accessToken)
           await tokenBlacklistModel.create({
                   tokenHash : tokenhash,
                   expiresAt : new Date(decoded.exp * 1000 )
          })
        }
        catch(err)
        {
             if(err.name !== "TokenExpiredError" && err.name !== "JsonWebTokenError")
             {
                  throw err
             }
        }
        }

        res.clearCookie("token",{
            httpOnly : true,
            secure : true,
            sameSite : "none"
        })

        res.clearCookie("refreshToken",{
             httpOnly : true,
             secure : true,
             sameSite : "none"
        })

          res.clearCookie("PasswordToken",{
              httpOnly : true,
              secure : true,
              sameSite : "none"
          })

          return res.status(200).json({
              message : "Password reset successfully"
          })
     }
     catch(err)
     {

         if(err.name === "TokenExpiredError")
         {
              return res.status(401).json({
                   message : "Password reset token expired"
              })
         }
         if(err.name === "JsonWebTokenError")
         {
             return res.status(401).json({
                  message : "Invalid password reset token"
             })
         }
             return res.status(500).json({
                message : "Internal server error"
             })  
     }

}

export { registerCustomer, registerSeller, verifyEmail, loginUser, logoutUser , refreshTokenController , resendOTP , forgotPassword , verifyResetOTP , resetPassword};
