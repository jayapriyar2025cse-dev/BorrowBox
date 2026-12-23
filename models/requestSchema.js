const  mongoose = require("mongoose");
 let requestSchema = mongoose.Schema({
    itemId:{
       type:mongoose.Schema.Types.ObjectId,
       ref:"items",
       required:[true,"Mention the requested item"] 
    },
    borrowerId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:true
    },
    lenderId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:true,
    },
    message:{
        type:String,
        default:""
    },
    status:{
        type:String,
        enum:["Pending","Accepted","Rejected","Borrowed","Completed"],
        default:"Pending"
    },
    lenderHandoverConfirmed:{
    type:Boolean,
    default:false
},
    borrowerHandoverConfirmed:{
    type:Boolean,
    default:false
},
lenderReturnConfirmed:{
    type:Boolean,
    default:false
},
borrowerReturnConfirmed:{
    type:Boolean,
    default:false
},
rewardGiven:{
    type:Boolean,
    default:false
}
 },{timestamps:true})

 let requestModel = mongoose.model("requests",requestSchema)
 module.exports = requestModel;