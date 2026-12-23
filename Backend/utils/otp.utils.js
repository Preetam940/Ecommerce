import crypto from "crypto"

function generateOTP()
{
        const otp = crypto.randomInt(100000,1000000)

        return otp
    
}


function hashOTP(otp)
{
          const hashedOTP = crypto.createHash('sha256').update(String(otp)).digest('hex')

          return hashedOTP
}


export { generateOTP , hashOTP }