const mongoose = require('mongoose')
let userSchema = mongoose.Schema({
    name:{
        type:String,
        required:[true,"Kindly enter your name "],
        minlength : [3,"Name must be atleast 3 characters"]
    },
    email:{
        type:String,
        unique:[true,"Email aldready registered"],
        required:[true,"Please enter email"]
    },
    password:{
        type:String,
        required:[true,"Please enter password"],
        minlength:[8,"Password must be atleast 8 characters"]
    },
    role:{
        type:String,
        enum:["user","admin"],
        required:[true,"Mention the role"],
        default:"user"
    },
    bio:{
        type:String,
        default:""
    },
    phone:{
        type:String,
        required:[true,"Kindly enter your mobile number"],
        minlength:[10,"Minimum 10 char require"],
        maxlength:[10,"Maximum 10 char allowed"]
    }
},{timestamps:true})

let userModel = mongoose.model("users",userSchema)
module.exports = userModel;