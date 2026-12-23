import  { fileTypeFromBuffer } from "file-type"


const allowedTypes = [
     "image/jpeg",
     "image/png" ,
     "image/webp" 
]
async function validateImageSignature(req,res,next)
{
        try
        {      
             if(!req.files || req.files.length === 0 )
              {
                           return next()
               } 
                for(const file of req.files)
                {
                     
                      const filetype = await fileTypeFromBuffer(file.buffer)


                      if(!filetype)
                      {
                          return res.status(400).json({
                              message : "file is not allowed"
                          })
                      }
                    
                      if(!allowedTypes.includes(filetype?.mime))
                      {
                           return res.status(400).json({
                               message : "file is not allowed"
                           })
                      }

                      if(filetype.mime !== file.mimetype)
                      {
                          return res.status(400).json({
                             message : "file is not allowed"
                          })
                      }
                      
                }
                next()
        }
        catch(err)
        {
              console.error(err)
               return res.status(500).json({
                  message : "Internal server error"
               })
        }
}

export default validateImageSignature