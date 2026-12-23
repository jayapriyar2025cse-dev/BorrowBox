const itemModel = require('../models/itemSchema')


const addItem =async(req,res)=>{
    let item = req.body;
    try{
         item.owner = req.user._id;
         item.likes = [];
           let data = await itemModel.create(item)
//            console.log("Owner from token:", req.user._id);
// console.log("Owner from body:", item.owner);
           res.status(201).send(data)
    }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
}
}

const GetItems  = async(req,res)=>{
    try{
    res.set('Cache-Control', 'no-store')
    let item = await itemModel.find({availability:"Available"})
    res.status(200).send(item)
    }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
}
}

const GetMyItem  = async(req,res)=>{
    try{
    res.set('Cache-Control', 'no-store')
    let item = await itemModel.find({owner : req.user._id})
    res.status(200).send(item)
    }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
}
}

const GetItemsId = async(req,res)=>{
     let id =req.params.id;
    try{
        res.set('Cache-Control', 'no-store')
        let item = await itemModel.findOne({_id:id})
        if(item){
        res.status(200).send(item)
        }
        else{
            res.status(404).send({"message":"No item found"})
        }
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
}


const getItemsByName = async(req,res)=>{
    let item =req.params.name;
    try{
        let data = await itemModel.find({name:{$regex:item,$options:'i'}})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
}

//update all items
const updatesItemsId = async(req,res)=>{
    let userdata = {...req.body}
    delete userdata.likes
    delete userdata.owner
    let id = req.params.id
    try{
        let data = await itemModel.findOneAndUpdate( {_id:id,owner:req.user._id},userdata,{new:true,runValidators:true})
        if(data){
        res.status(200).send({data , " message":"Item updated successfully"})
        }
        else{
            res.status(404).send({"message":"Item not found or you are not the owner"})
        }
    }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}


const updateSomeItemById = async(req,res)=>{
    let userdata = {...req.body}
    delete userdata.likes
    delete userdata.owner
    let id = req.params.id
    try{
        let data = await itemModel.findOneAndUpdate({_id:id,owner:req.user._id},userdata,  {new:true, runValidators:true})
        if(data){
        res.status(200).send({data , " message":"Item updated successfully"})
        }
        else{
            res.status(404).send({"message":"Item not found or you are not the owner"})
        }
    }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}


const deleteItemsById = async(req,res)=>{
     let id = req.params.id;
     try{
        let data = await itemModel.findOneAndDelete({_id:id,owner:req.user._id})
        if(data){
        res.status(200).send({"message":"Item deleted successfully","deletedItem":data})
        }
        else{
    res.status(404).send({"message":"Item not found or you are not the owner"})
}
     }
     catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
     }
}

// Public user-to-user item like toggle (separate from contribution rewards)
const toggleItemLike = async(req,res)=>{
    let id = req.params.id
    let userId = req.user._id
    try{
        let item = await itemModel.findById(id)
        if(!item){
            return res.status(404).send({"message":"Item not found"})
        }

        let alreadyLiked = false
        if(item.likes && item.likes.some((likeId)=> likeId.toString() === userId.toString())){
            alreadyLiked = true
        }

        let updatedItem
        if(alreadyLiked){
            updatedItem = await itemModel.findByIdAndUpdate(
                id,
                {$pull: {likes: userId}},
                {new: true}
            )
        }
        else{
            updatedItem = await itemModel.findByIdAndUpdate(
                id,
                {$addToSet: {likes: userId}},
                {new: true}
            )
        }

        let likesCount = updatedItem.likes ? updatedItem.likes.length : 0
        res.status(200).send({
            "message": alreadyLiked ? "Item unliked" : "Item liked",
            "liked": !alreadyLiked,
            "likesCount": likesCount,
            "data": updatedItem
        })
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
}

module.exports = {addItem, GetItems,GetMyItem, GetItemsId, getItemsByName, updatesItemsId, updateSomeItemById, deleteItemsById, toggleItemLike}