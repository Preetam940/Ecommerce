import mongoose from "mongoose"

const productSchema = new mongoose.Schema({
        
          name : {
             type : String ,
             required : true,
             trim : true
          },
          description : {
             type : String ,
             trim : true
          },
          price : {
               type : Number , 
               required : true,
               min : 0
          },
          stock :{
              type : Number ,
              required : true,
              min : 0 , 
              default : 0 ,
              validate : {
                   validator : Number.isInteger,
                   message : "Stock must be an integer"
              }
          },
          seller : {
               
                type : mongoose.Schema.Types.ObjectId,
                ref : "User",
                required : true
          },
          images : {
                
                 type : [String],
                 default : []
          },
          isActive : {
                type : Boolean,
                default : true
          },
          category : {
                type : mongoose.Schema.Types.ObjectId,
                ref : "Category",
                required : true
          }
        }, {timestamps : true})

const ProductModel = mongoose.model("Product",productSchema)

export default ProductModel