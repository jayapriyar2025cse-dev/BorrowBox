const requestModel = require('../models/requestSchema')
const itemModel = require('../models/itemSchema')
const userModel = require('../models/userSchema')

const createRequest = async(req,res)=>{
   let userReq = req.body
   try{
    let item = await itemModel.findById(userReq.itemId)
    if(!item){
        return res.status(404).send({"message":"Item not found"})
    }
    if(item.owner.toString() === req.user._id.toString()){
    return res.status(400).send({"message":"You cannot request your own item"})
}
    if(item.availability !== "Available"){
    return res.status(400).send({"message":"Item is not available for borrowing"})
}
    userReq.borrowerId = req.user._id
    userReq.lenderId = item.owner
      let data = await requestModel.create(userReq) // .populate('itemId').populate('borrowerId').populate('lenderId')
      res.status(201).send({"message":"Request sent successfully","data":data})
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}

const getRequest = async(req,res)=>{
   let userReq = req.body
   try{
      let data = await requestModel.find(userReq).populate("itemId").populate("borrowerId","name").populate("lenderId","name")
      res.status(200).send(data)
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}

const sentRequest = async(req,res)=>{
    try{
        let data = await requestModel.find({borrowerId:req.user._id}).populate("itemId").populate("lenderId","name")
        res.status(200).send( {"message":"Sent requests","data":data})
    }
     catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}

const ReceivedRequest = async(req,res)=>{
    try{
        let data = await requestModel.find({lenderId:req.user._id}).populate("itemId").populate("borrowerId","name")
        res.status(200).send( {"message":"received requests","data":data})
    }
     catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}

const GetRequestById = async(req,res)=>{
   let id = req.params.id
   try{
      let data = await requestModel.findById(id).populate("itemId").populate("borrowerId","name").populate("lenderId","name")
      res.status(200).send(data)
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}

const UpdateStatus = async(req,res)=>{
    let id = req.params.id
    let upstatus = req.body.status
    try{
        if(upstatus !=="Accepted" && upstatus !=="Rejected"){
            res.status(400).send({"message":"Invalid status"})
        }
        let data = await requestModel.findOneAndUpdate({_id:id,lenderId:req.user._id,status:"Pending"},
            {status:upstatus},
           { returnDocument:'after'}
        )
        if(data){
            res.status(200).send({"message":"Request status updated ",data})
        }
        else{
            res.status(404).send({"message":"Request not found"})
        }
    }
     catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}

const handover = async(req,res)=>{
    let id =req.params.id;
   try{
    let data = await requestModel.findById(id);
    if(!data){
        return res.status(404).send({"message":"Request not found"})
    }
    if(data.status != "Accepted"){
        return res.status(400).send({"message":"Request not accepted"})
    }
    if(data.lenderId.toString() === req.user._id.toString()){
        if(data.lenderHandoverConfirmed){
        return res.status(400).send({"message":"Already confirmed"})
    }
        data.lenderHandoverConfirmed = true;
    }
    else if(data.borrowerId.toString() === req.user._id.toString()){
        if(data.borrowerHandoverConfirmed){
        return res.status(400).send({"message":"Already confirmed"})
    }
        data.borrowerHandoverConfirmed = true;
    }
    else{
        return res.status(403).send({"message":"Unauthorized access"})
    }

    if(data.lenderHandoverConfirmed && data.borrowerHandoverConfirmed){
        let item = await itemModel.findById(data.itemId) 
        if(!item){
            return res.status(404).send({"message":"Item not found"})
        }
        let updatedItem = await itemModel.findOneAndUpdate(
            {_id: data.itemId},
            {availability: "Borrowed"},
            {new: true}
        )
        if(!updatedItem){
            return res.status(404).send({"message":"Item not found"})
        }
        data.status = "Borrowed"
    }
    await data.save()
    return res.status(200).send({"message":"Handover confirmed", "data":data})
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}

const ReturnRequest =  async(req,res)=>{
    let id =req.params.id;
   try{
    let data = await requestModel.findById(id);
    if(!data){
        return res.status(404).send({"message":"Return Request not found"})
    }
    if(data.status != "Borrowed"){
        return res.status(400).send({"message":"Item is not currently borrowed"})
    }
    if(data.lenderId.toString() === req.user._id.toString()){
        if(data.lenderReturnConfirmed){
        return res.status(400).send({"message":"Already confirmed"})
    }
        data.lenderReturnConfirmed = true;
    }
    else if(data.borrowerId.toString() === req.user._id.toString()){
        if(data.borrowerReturnConfirmed){
        return res.status(400).send({"message":"Already confirmed"})
    }
        data.borrowerReturnConfirmed = true;
    }
    else{
        return res.status(403).send({"message":"Unauthorized access"})
    }

    if(data.lenderReturnConfirmed && data.borrowerReturnConfirmed){
        let updatedItem = await itemModel.findOneAndUpdate(
            {_id: data.itemId, availability: "Borrowed"},
            {availability: "Available"},
            {new: true}
        )
        if(!updatedItem){
            let existingItem = await itemModel.findById(data.itemId)
            if(!existingItem){
                return res.status(404).send({"message":"Item not found"})
            }
            return res.status(400).send({"message":"Item is not in borrowed state"})
        }

        let updatedRequest = await requestModel.findOneAndUpdate(
            {_id: data._id, status: "Borrowed", rewardGiven: {$ne: true}},
            {
                lenderReturnConfirmed: true,
                borrowerReturnConfirmed: true,
                status: "Completed",
                rewardGiven: true
            },
            {new: true}
        )

        if(!updatedRequest){
            // Safe recovery: restore item status if request was already completed
            await itemModel.findByIdAndUpdate(data.itemId, {availability: "Borrowed"})
            return res.status(400).send({"message":"Return already completed and reward already awarded"})
        }

        let newBadges = []
        let lender = await userModel.findById(data.lenderId)
        if(lender){
            lender.contributionLikes = (lender.contributionLikes || 0) + 1
            lender.contributionScore = (lender.contributionScore || 0) + 10
            lender.successfulShares = (lender.successfulShares || 0) + 1

            if(!lender.badges){
                lender.badges = []
            }

            if(lender.successfulShares >= 1 && !lender.badges.includes("First Share")){
                lender.badges.push("First Share")
                newBadges.push("First Share")
            }
            if(lender.successfulShares >= 5 && !lender.badges.includes("Helpful Contributor")){
                lender.badges.push("Helpful Contributor")
                newBadges.push("Helpful Contributor")
            }
            if(lender.successfulShares >= 10 && !lender.badges.includes("Community Hero")){
                lender.badges.push("Community Hero")
                newBadges.push("Community Hero")
            }
            if(lender.successfulShares >= 25 && !lender.badges.includes("Generous Lender")){
                lender.badges.push("Generous Lender")
                newBadges.push("Generous Lender")
            }
            if(lender.successfulShares >= 50 && !lender.badges.includes("Sharing Champion")){
                lender.badges.push("Sharing Champion")
                newBadges.push("Sharing Champion")
            }

            await lender.save()
        }

        return res.status(200).send({
            "message":"Return confirmed",
            "data": updatedRequest,
            "rewardAwarded": true,
            "newBadges": newBadges
        })
    }
    await data.save()
    return res.status(200).send({"message":"Return confirmed", "data":data, "rewardAwarded": false, "newBadges": []})
   }
   catch(err){
    console.log(err)
    res.status(500).send({"message":"Server failed to load"})
} }

module.exports = {createRequest, getRequest, sentRequest, ReceivedRequest, GetRequestById, UpdateStatus,handover,ReturnRequest}




