import mongoose from "mongoose";

const  tokenBlacklistSchema = new mongoose.Schema({
       
           tokenHash : {
                   type : String,
                    unique : true,
                    required : true
           },
           expiresAt : {
                 type : Date,
                 required : true
           }
}).index({ expiresAt : 1 } , {expireAfterSeconds : 0 })


const tokenBlacklistModel = mongoose.model("AccessTokenBlacklist",tokenBlacklistSchema)

export default tokenBlacklistModel