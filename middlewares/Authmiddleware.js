const jwt = require('jsonwebtoken')
const userModel = require('../models/userSchema')

const middleware = (req,res,next)=>{
    if(!req.headers.authorization || !req.headers.authorization.startsWith("Bearer ")){
        return res.status(401).send({"message":"Unauthorized access"})
    }
     let token = req.headers.authorization.split(" ")[1]
     if(token && token.trim()){
        jwt.verify(token.trim(),process.env.secret_Key,async(err,success)=>{
            if(err){
               return res.status(401).send({"message":"Token is invalid or expired"})
            }
            try{
                if(!success || typeof success !== "string"){
                    return res.status(401).send({"message":"Token is invalid"})
                }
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
        return res.status(401).send({"message":"Unauthorized access"})
     }
}

const authmiddleware = (req,res,next)=>{
    if(!req.user){
        return res.status(401).send({"message":"Unauthorized access"})
    }
    let role = req.user.role;
    if(role==="admin"){
            next()
    }
    else{
        return res.status(403).send({"message":"Only admins are allowed!"})
    }
}

module.exports = {middleware,authmiddleware}