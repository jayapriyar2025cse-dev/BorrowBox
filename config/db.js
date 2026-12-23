const mongoose = require('mongoose')

const connectDB = async()=>{
    try{
        let data = await mongoose.connect(process.env.MONGO_URI)
        console.log("Connected To Database")
    }
    catch(err){
        console.log(err,"Failed to connect MongoDB")
        throw err;
    }
}

module.exports = connectDB