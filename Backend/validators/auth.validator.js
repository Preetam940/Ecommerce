import validator from "validator";


function registerValidations(req,res,next)
{
      try{

         if(!req.body || typeof(req.body) !== "object" || Array.isArray(req.body))
         {
               return res.status(400).json({
                   message : "Invalid request body"
               })
         }
             const { name , email , password } = req.body

                 
                if(typeof(name) === "string" && typeof(email) === "string" && typeof(password) === "string")
                { 
                   if(!name.trim() || !email.trim() || password.length === 0)
                    {
                       return res.status(400).json({
                           message : "Some fields are empty"
                       })
                     }
                }
                else
                {
                         return res.status(400).json({
                                
                            message : "Some fields are missing or invalid field types"
                         })
                }

                const normalizedName = name.trim()
                const normalizedEmail = email.trim().toLowerCase()

                if(normalizedName.length < 2 || normalizedName.length > 50)
                {
                        return res.status(400).json({
                              message : "name must be between 2 to 50 characters long"
                        })
                }
           
                if(!validator.isEmail(normalizedEmail))
                {
                      return res.status(400).json({
                          message : "email is not valid"
                      })
                }

                const PasswordValidationcheck = validator.isStrongPassword(password,{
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
                
                req.body.name = normalizedName;
                req.body.email = normalizedEmail;

                next()
            }
            catch(err)
            {
                console.error("Registration validation error:",err);
                
                return res.status(500).json({
                      message : "Internal server error"
                })
            }

}

function verifyEmailValidations(req,res,next)
{
            const { email , otp } = req.body;

            if(typeof(email) !== "string" || !email.trim())
            {
                   return res.status(400).json({
                     message : "Email is required"
                   })
            }

            const normalizedEmail = email.trim().toLowerCase()

            if (!validator.isEmail(normalizedEmail)) {

               return res.status(400).json({
                message: "Email is not in correct format"
           });
         }
          
        
            if(typeof(otp) !== "string" || !/^\d{6}$/.test(otp))
            {
                    return res.status(400).json({
                          message : "OTP is not in correct format"
                    })
            }

            req.body.email = normalizedEmail
            next()
}

function loginValidations(req,res,next)
{
         if(!req.body || typeof(req.body) !== "object" || Array.isArray(req.body))
         {
               return res.status(400).json({
                   message : "Invalid request body"
               })
         }
             const { email , password } = req.body

                 
                if( typeof(email) === "string" && typeof(password) === "string")
                { 
                   if(!email.trim() || password.length === 0)
                    {
                       return res.status(400).json({
                           message : "Some fields are empty"
                       })
                     }
                }
                else
                {
                         return res.status(400).json({
                                
                            message : "Some fields are missing or invalid field types"
                         })
                }

                const normalizedEmail = email.trim().toLowerCase()

                if(!validator.isEmail(normalizedEmail))
                {
                      return res.status(400).json({
                          message : "email is not valid"
                      })
                }
   
                req.body.email = normalizedEmail;

                next()
}

export { registerValidations , verifyEmailValidations,loginValidations }