import dotenv from "dotenv"
dotenv.config()
import { Resend } from "resend";

const resend = new Resend(process.env.EMAIL_API_KEY);

async function sendEmail(to,subject,html)
{
        try
        {
              const { data , error } = await resend.emails.send({
                  from : "Your App <onboarding@resend.dev>",
                  to : to,
                  subject : subject,
                  html : html 
              })

              if(error)
              {
                    return {
                          success : false,
                          message : error.message
                    }
              }

              return {
                  success: true,
                  message : "Email sent successfully",
                  emailId : data.id
              }
        }
        catch(err)
        {
               return {
                    success: false,
                    message : err.message
               }
        }
}

export default sendEmail