import dotenv from "dotenv"
dotenv.config()
import mongoose from "mongoose";
import categoryModel from "../models/category.model.js";

const categories = [
    {
        name : "Electronics",
        slug : "electronics",
        description : "Electronic products"
    },
    {
          name : "Fashion",
          slug : "fashion",
          description : "Fashion products"
    },
    {
         name : "Home & Kitchen",
         slug : "home-kitchen",
         description : "Home & Kitchen products"
    },
    {
         name : "Sports",
         slug : "sports",
         description : "Sports products"
    },
    {
           name : "Books",
           slug : "books",
           description : "Books products"
    },
    {
          name : "Beauty & Personal Care",
          slug : "beauty-personal-care",
          description : "Beauty & Personal products"
    },
    {
         name : "Grocery",
         slug : "grocery",
         description : "Grocery products"
    },
    {
           name : "Toys & Games",
           slug : "toys-games",
           description : "Toys & Games products"
    }
]

     
try
{
    
    await mongoose.connect(process.env.MONGO_URI)
    await categoryModel.insertMany(categories)
    console.log("Categories created successfully")
}
catch(err)
{
        console.log("Error",err)
}
finally
{
         await mongoose.disconnect()
}
