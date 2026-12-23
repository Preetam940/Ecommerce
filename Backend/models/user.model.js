import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
        
        name : {
             type : String ,
             required : true
        },
        email : {
             type : String ,
             unique : true,
             lowercase : true,
             trim : true,
             required : true
        },

        password : {
              type : String , 
              required : true ,
              select : false
        },
        role : {
               type : String ,
               required : true,
              enum : ['CUSTOMER','SELLER']
        },
       
        sellerStatus : {
                type : String ,
                required : function()
                {
                        return this.role === "SELLER"
                },
                enum : ["APPROVED","SUSPENDED"]
        },
        isEmailVerified : {
                  type : Boolean,
                  default : false
        }

},{timestamps : true})

const userModel = mongoose.model("User",userSchema)

export default userModel