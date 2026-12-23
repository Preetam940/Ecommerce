import crypto from "crypto"


function hashtoken(accessToken)
{
        const hash =  crypto.createHash("sha256").update(accessToken).digest("hex")

        return hash
}

export default hashtoken