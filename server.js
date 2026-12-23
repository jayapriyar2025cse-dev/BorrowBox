
require('dotenv').config()

const mongoose = require('mongoose')
const app = require('./app')

let port = process.env.port || 3001

mongoose.connect(process.env.MONGO_URL)
.then(() => {
    console.log("Connected To Database")

    app.listen(port, () => {
        console.log(`Server is running on port ${port}`)
    })
})
.catch((err) => {
    console.log("Database connection failed:", err)
})
