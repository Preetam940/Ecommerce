import categoryModel from "../models/category.model.js"


async function getCategories(req,res)
{
         try 
         {
                const categories = await categoryModel.find({
                     isActive : true
                }).sort({ name : 1 })

                
                return res.status(200).json({
                      success : true,
                      categories
                })

         }
         catch(err)
         {
                return res.status(500).json({
                     message : "Internal server error"
                })
         }
}

export default getCategories