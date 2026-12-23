import mongoose from "mongoose"

const categorySchema = new mongoose.Schema({
      
        name : {
             type : String,
             required : true,
             trim : true
        },
        slug : {
              type : String ,
              required : true,
              unique : true,
              trim : true
        },
        description :{
                type : String
        },
        image : {
                type : String ,
        },
        isActive : {
               type : Boolean,
               default : true
        }
}, {timestamps : true})

const categoryModel = mongoose.model("Category",categorySchema)

export default categoryModel