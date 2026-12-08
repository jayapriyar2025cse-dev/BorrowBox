const express = require('express')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const userModel = require('./Schemas/userSchema')
const itemModel = require('./Schemas/itemSchema')

const app = express();
app.use(express.json())

//register endpoint

app.post("/register",(req,res)=>{
    let userCred=req.body;
   try{
        bcrypt.hash(userCred.password,10,async(err,hashedPassword)=>{
            if(hashedPassword){
                userCred.password=hashedPassword;
                let user=await userModel.create(userCred)
                res.status(201).send({"message":"User registered successfully"})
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
            if(success){
               jwt.sign(userCred.email,"Target@9906",(err,token)=>{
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
app.post("/additem",async(req,res)=>{
    let item = req.body;
    try{
           let data = await itemModel.create(item)
           res.status(201).send(data)
    }
   catch(err){
    console.log(err)
   }
})

app.get("/items",async(req,res)=>{
    try{
    let item = await itemModel.find()
    res.send(item)
    }
    catch(err){
        console.log(err)
    }
})
app.get("/items/:id",async(req,res)=>{
    try{
        let id =req.params.id;
        let item = await itemModel.findOne({_id:id})
        res.send(item)
    }
    catch(err){
        console.log(err)
    }
})

// //item by name
// app.get("/items/:name",async(req,res)=>{
//     try{
//         let Name =req.params.name;
//         let item = await itemModel.findOne({name:Name})
//         res.send(item)
//     }
//     catch(err){
//         console.log(err)
//     }
// })


mongoose.connect("mongodb://localhost:27017/borrow_box")
.then(()=>console.log("Connected To Database"))
.catch((err)=>console.log(err))


app.listen(3001,()=>{
    console.log("Server is running on port 3001")
})