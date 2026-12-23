const requestModel = require('../models/requestSchema')
const messageModel = require('../models/messageSchema')

// Send Message
let SendMessage = async(req,res)=>{
    try{
        let id = req.params.id
         let message = req.body?.message

        let data = await requestModel.findById(id)

        if(!data){
            return res.status(404).send({"message":"Request not found"})
        }

        if(data.borrowerId.toString() !== req.user._id.toString() &&
           data.lenderId.toString() !== req.user._id.toString()){
            return res.status(403).send({"message":"Unauthorized access"})
        }

        if(data.status != "Accepted" && data.status != "Borrowed"){
            return res.status(400).send({"message":"Chat is not available"})
        }

        if(!message || !message.trim()){
            return res.status(400).send({"message":"Message cannot be empty"})
        }

        let newMessage = await messageModel.create({
            requestId:id,
            senderId:req.user._id,
            message:message
        })

        return res.status(201).send({
            "message":"Message sent successfully",
            "data":newMessage
        })
    }
    catch(err){
        console.log(err)
        res.status(500).send({"message":"Server failed to send message"})
    }
}


// Get Messages
let GetMessages = async(req,res)=>{
    try{
        let id = req.params.id

        let data = await requestModel.findById(id)

        if(!data){
            return res.status(404).send({"message":"Request not found"})
        }

        if(data.borrowerId.toString() !== req.user._id.toString() &&
           data.lenderId.toString() !== req.user._id.toString()){
            return res.status(403).send({"message":"Unauthorized access"})
        }

        if(data.status != "Accepted" &&
           data.status != "Borrowed" &&
           data.status != "Completed"){
            return res.status(400).send({"message":"Chat is not available"})
        }

        let messages = await messageModel.find({requestId:id})
            .populate("senderId","name")
            .sort({createdAt:1})

        return res.status(200).send({
            "message":"Messages fetched successfully",
            "data":messages
        })
    }
    catch(err){
        console.log(err)
        res.status(500).send({"message":"Server failed to fetch messages"})
    }
}

module.exports = {SendMessage,GetMessages}