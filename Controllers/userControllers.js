const bcrypt =  require('bcrypt')
const jwt = require('jsonwebtoken')
const userModel = require('../models/userSchema')
const itemModel = require('../models/itemSchema')


const Register = async (req,res)=>{
    let userCred=req.body;
   try{
        bcrypt.hash(userCred.password,10,async(err,hashedPassword)=>{
            if(hashedPassword){
                userCred.password=hashedPassword;
                userCred.contributionLikes = 0;
                userCred.contributionScore = 0;
                userCred.successfulShares = 0;
                userCred.badges = [];
                let user=await userModel.create(userCred)
                res.status(201).send({"message":"User registered successfully"})
            }
        })
    }
    catch(err){ 
        console.log(err)
    }
}

const Login = async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
      if(data){
        bcrypt.compare(userCred.password,data.password,(err,success)=>{
            if(success){
               jwt.sign(userCred.email,process.env.secret_Key,(err,token)=>{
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
}


const Users = async(req,res)=>{
    try{
        let data = await userModel.find()
        res.status(200).send(data)
    }
    catch(err){
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
   }
}

//get profile
const GetProfile = async(req,res)=>{
    let id = req.user._id;
    try{
        let data = await userModel.findById(id,{password:0})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
}

const UpdateProfile = async(req,res)=>{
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
}

const deleteUserByAdmin = async(req,res)=>{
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
}

const Logout  = async(req,res)=>{
   try{
     res.status(200).send({"message":"User logged out successfully"})
   }
   catch(err){
     res.status(500).send({"message":"Server failed to load"})
     console.log(err)
   }
}

const promoteToAdmin = async (req,res) => {
    try{
        let user = await userModel.findById(req.params.id)

        if(!user){
            return res.status(404).json({message:"User not found"})
        }

        user.role = "admin"
        await user.save()

        res.status(200).json({message:"User promoted to Admin successfully"})
    }
    catch(err){
        res.status(500).json({message:err.message})
    }
}

const GetLeaderboard = async(req,res)=>{
    try{
        let data = await userModel.find(
            {},
            {name:1, role:1, contributionScore:1, contributionLikes:1, successfulShares:1, badges:1}
        ).sort({contributionScore:-1, successfulShares:-1, contributionLikes:-1})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"Server failed to load"})
        console.log(err)
    }
}

module.exports = {Register,Login,Users,GetProfile,UpdateProfile,deleteUserByAdmin,Logout,promoteToAdmin,GetLeaderboard}
