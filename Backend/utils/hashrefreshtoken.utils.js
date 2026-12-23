import crypto from "crypto"

function hashrefreshtoken(refreshToken)
{
         const hashRefresh = crypto.createHash("sha256").update(refreshToken).digest("hex")

         return hashRefresh
}

export default hashrefreshtoken