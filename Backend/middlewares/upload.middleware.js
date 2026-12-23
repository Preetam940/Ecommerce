import multer from "multer"


const allowedTypes = [
     "image/jpeg",
     "image/png" ,
     "image/webp" 
]
const upload = multer({
      storage : multer.memoryStorage(),
      limits : {
           fileSize : 5*1024*1024,
           files : 5
      },

      fileFilter : (req,file,cb) => {
          
             if(allowedTypes.includes(file.mimetype))
             {
                   cb(null,true)
             }
             else{
                   cb(new Error("Invalid file type"))
             }
      }
})


export default upload