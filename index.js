const express = require('express')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const helmet = require('helmet')
const limter = require('express-rate-limit')
const cors = require('cors')
const userModel = require('./models/userSchema')
const itemModel = require('./models/itemSchema')
const requestModel = require('./models/requestSchema')
require('dotenv').config();  

const app = express();
app.use(express.json())
app.use(helmet())
app.use(cors())

const rateLimit = limter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Too many requests "
})
 app.use('/register',rateLimit)
 app.use('/login',rateLimit)

//register endpoint
function middleware(req,res,next){
    if(!req.headers.authorization || !req.headers.authorization.startsWith("Bearer ")){
        return res.status(401).send({"message":"Unauthorized access"})
    }
     let token = req.headers.authorization.split(" ")[1]
     if(token){
        jwt.verify(token,process.env.secret_Key,async(err,success)=>{
            if(err){
               return res.status(401).send({"message":"Token is invalid"})
            }
            try{
                let user = await userModel.findOne({email:success})

                if(!user){
                    return res.status(401).send({"message":"User not found"})
                }

                req.user = user
                console.log("Authenticated user:", user.name, user._id);
                next()
            }
            catch(err){
                console.log(err)
                return res.status(500).send({"message":"Internal server error"})
            }
        })
     }
     else{
        res.send({"message":"Unauthorized access"})
     }
}

function authmiddleware(req,res,next){
    let role = req.user.role;
    if(role==="admin"){
            next()
    }
    else{
        res.status(403).send("Only admins are allowed!")
    }
}
app.post("/register",(req,res)=>{
    
    let userCred=req.body;
   try{
        bcrypt.hash(userCred.password,10,async(err,hashedPassword)=>{
            try{
                if(err){
        return res.status(500).send({"message":"Password hashing failed"})
    }
    if(hashedPassword){
        userCred.password = hashedPassword;
        let user = await userModel.create(userCred)
        return res.status(201).send({"message":"User registered successfully"})
    }
    
}
       catch(err){
              console.log(err)
              return res.status(500).send({"message":"Internal server error"})
       }
           
        })
       
    }
    catch(err){ 
        console.log(err)
    }
})

 //login endpoint
app.post("/login",async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
      if(data){
        bcrypt.compare(userCred.password,data.password,(err,success)=>{
            if(err){
                    return res.status(500).send({"message":"Internal server error"})
                }

            if(success){
               jwt.sign(userCred.email,process.env.secret_Key,(err,token)=>{
                if(err){
    return res.status(500).send({"message":"Token generation failed"})
}
                if(token){
                    res.send({"message":"User login success",
                        "Token":token})
                }
                else{
                    res.send({"message":"Token generation failed"})
                }
               })
            }

            else{
                res.send({"message":"Incorrect password"})
            }
        })
    }
    else{
        res.send({"message":"User not found"})
    }
}
    catch(err){
        console.log(err)
    }
})

//item endpoint
app.post("/additem",middleware,async(req,res)=>{
    let item = req.body;
    try{
         item.owner = req.user._id;
           let data = await itemModel.create(item)
//            console.log("Owner from token:", req.user._id);
// console.log("Owner from body:", item.owner);
           res.status(201).send(data)
    }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
}
})

app.get("/myitems",middleware,async(req,res)=>{
    try{
    let item = await itemModel.find({owner : req.user._id})
    res.status(200).send(item)
    }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
}
})


app.get("/items",middleware,async(req,res)=>{
    try{
    let item = await itemModel.find({availability:"Available"})
    res.status(200).send(item)
    }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
}
})


app.get("/items/:id",middleware,async(req,res)=>{
     let id =req.params.id;
    try{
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
})

//item by name
app.get("/items/name/:name",middleware,async(req,res)=>{
    let item =req.params.name;
    try{
        let data = await itemModel.find({name:{$regex:item,$options:'i'}})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
})

//update all items
app.put("/items/:id",middleware,async(req,res)=>{
    let userdata = req.body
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
})

app.patch("/items/:id",middleware,async(req,res)=>{
    let userdata = req.body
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
})

//delete an item
app.delete("/items/:id",middleware,async(req,res)=>{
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
})


// Request endpoint

app.post("/request",middleware,async(req,res)=>{
   let userReq = req.body
   try{
    let item = await itemModel.findById(userReq.itemId)
    if(!item){
        return res.status(404).send({"message":"Item not found"})
    }
    if(item.owner.toString() === req.user._id.toString()){
    return res.status(400).send({"message":"You cannot request your own item"})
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
})

app.get("/request",middleware,authmiddleware,async(req,res)=>{
   let userReq = req.body
   try{
      let data = await requestModel.find().populate("itemId").populate("borrowerId","name").populate("lenderId","name")
      res.status(200).send(data)
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
})

// to see sent  request
app.get("/request/sent", middleware,async(req,res)=>{
    try{
        let data = await requestModel.find({borrowerId:req.user._id}).populate("itemId").populate("lenderId","name")
        res.status(200).send( {"message":"Sent requests","data":data})
    }
     catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
})

app.get("/request/received", middleware,async(req,res)=>{
    try{
        let data = await requestModel.find({lenderId:req.user._id}).populate("itemId").populate("borrowerId","name")
        res.status(200).send( {"message":"received requests","data":data})
    }
     catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
})

app.get("/request/:id",middleware,async(req,res)=>{
   let id = req.params.id
   try{
      let data = await requestModel.findOne({
         _id:id,
    $or:[
        {borrowerId:req.user._id},
        {lenderId:req.user._id}
    ]
   }).populate("itemId").populate("borrowerId","name").populate("lenderId","name")
      if(data){
    res.status(200).send(data)
}
else{
    res.status(404).send({"message":"Request not found"})
}
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
})

app.patch("/request/:id/status",middleware,async(req,res)=>{
    let id = req.params.id
    let upstatus = req.body.status
    try{
        if(upstatus !=="Accepted" && upstatus !=="Rejected"){
            return res.status(400).send({"message":"Invalid status"})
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
})

// handover endpoint

app.put("/request/:id/handover",middleware,async(req,res)=>{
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
        data.status = "Borrowed"
        let item = await itemModel.findById(data.itemId) 
        if(!item){
            return res.status(404).send({"message":"Item not found"})
        }
        item.availability = "Borrowed"
        await item.save()
    }
    await data.save()
    return res.status(200).send({"message":"Handover confirmed", "data":data})
   }
   catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
})

//return endpoint
app.put("/request/:id/return",middleware, async(req,res)=>{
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
            let item = await itemModel.findById(data.itemId) 
        if(!item){
            return res.status(404).send({"message":"Item not found"})
        }

        if(item.availability != "Borrowed"){
            return res.status(400).send({"message":"Item is not in borrowed state"})
               }

        data.status = "Completed"
 
        item.availability = "Available"
        await item.save()
    }
    await data.save()
    return res.status(200).send({"message":"Return confirmed", "data":data})
   }
   catch(err){
    console.log(err)
    res.status(500).send({"message":"Server failed to load"})
} })


//users endpoint
app.get("/users",middleware,authmiddleware,async(req,res)=>{
    try{
        let data = await userModel.find()
        res.status(200).send(data)
    }
    catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
})

//get profile
app.get("/profile",middleware,async(req,res)=>{
    let id = req.user._id;
    try{
        let data = await userModel.findById(id,{password:0})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
})

app.put("/profile",middleware,async(req,res)=>{
    let userDet = {name:req.body.name, bio:req.body.bio, phone:req.body.phone}
    let id = req.user._id
    try{
        let data =await userModel.findByIdAndUpdate(id,userDet,{new:true,runValidators:true}).select("-password")
       
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
})

app.delete("/admin/users/:id",middleware,authmiddleware,async(req,res)=>{
   let id = req.params.id;
   try{
    let user = await userModel.findById(id);
    if(!user){
        return res.status(404).send({"message":"User not found"})
    }
    if(user.role==="admin"){
        return res.status(403).send({"message":"Cannot delete admin user"})
    }
      await itemModel.deleteMany({owner:id})
    let data = await userModel.findByIdAndDelete(id)
    res.status(200).send({"message":"User deleted successfully","deletedUser":data})
   }
  catch(err){
     res.status(500).send({"message":"Server failed to load"})
     console.log(err)
  }
})

app.post("/logout",middleware,async(req,res)=>{
   try{
     res.status(200).send({"message":"User logged out successfully"})
   }
   catch(err){
     res.status(500).send({"message":"Server failed to load"})
     console.log(err)
   }
})



mongoose.connect(process.env.MONGO_URL)
.then(()=>console.log("Connected To Database"))
.catch((err)=>console.log(err))


app.listen(process.env.port,()=>{
    console.log("Server is running on port 3001")
})