const mongoose = require('mongoose')

let itemSchema = mongoose.Schema({
    name:{
        type:String,
        required:[true,"Please enter item name"],
    },
    description:{
        type:String,
        required:[true,"Mention the description about the item"],
        default:""
    },
    category:{
        type:String,
        enum:["Books","Electronics","Sports","Tools","others"],
        required:[true,"Kindly mention the category"]
    },
    condition:{
        type:String,
        enum:["Good","Bad","Fair"],
        required:[true,"Mention the condition of an item"]
    },
    image:{
        type:String,
        default:""
    },
    availability:{
        type:String,
        enum:["Available","Not Available","Borrowed"],
        required:[true,"Mention availability"]
    },
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"Item owner is required"]
    },
    likes:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users"
    }]
},{timestamps:true})

let itemModel = mongoose.model("items",itemSchema)
module.exports = itemModel