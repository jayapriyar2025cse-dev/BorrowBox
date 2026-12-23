const mongoose = require('mongoose')

let messageSchema = mongoose.Schema({
    requestId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"requests",
        required:true
    },
    senderId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:true
    },
    message:{
        type:String,
        required:true,
        trim:true,
        maxlength:[1000,"Message must be below 1000 characters"]
    }
},{timestamps:true})

let messageModel = mongoose.model("messages",messageSchema)

module.exports = messageModel