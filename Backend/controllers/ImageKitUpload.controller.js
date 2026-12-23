import imagekit from "../config/imagekit.js"
import { toFile } from "@imagekit/nodejs"
import crypto from "crypto"
async function uploadProductImages(req,res)
{
     try
     {
              if(!req.files || req.files.length === 0)
              {
                   return res.status(400).json({
                     success : false,
                     message : "Please upload at least one image"
                   })
              }

             const uploadedImages = await Promise.all(

                req.files.map(async (file) =>{

                       const extension = {
                           "image/jpeg" : "jpg",
                           "image/png" : "png",
                           "image/webp" : "webp"
                       }[file.mimetype]

                       const fileName = `${crypto.randomUUID()}.${extension}`

                       const result = await imagekit.files.upload({
                          file : await toFile(file.buffer , fileName),
                          fileName : fileName,
                          folder : "/products"
                       })

                       return {
                        url : result.url,
                        fileId : result.fileId
                       }
                })
             )

             return res.status(200).json({
                 success : true,
                 message : "Images uploaded successfully",
                 images : uploadedImages
             })
     }
     catch(err)
     {
            console.error("Image upload error:", err)

        return res.status(500).json({
            success: false,
            message: "Image upload failed"
        })
    }
}

export default uploadProductImages
