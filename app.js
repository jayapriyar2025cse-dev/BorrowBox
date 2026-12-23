const express = require('express')
const helmet = require('helmet')
const cors = require('cors')

const userRoutes = require('./routes/userRoutes')
const itemRoutes = require('./routes/itemRoutes')
const requestRoutes = require('./routes/requestRoutes')
const messageRoutes = require('./routes/messageRoutes')

const app = express()

app.use(express.json())
app.use(helmet())
app.use(cors())

app.use('/', userRoutes)
app.use('/', itemRoutes)
app.use('/', requestRoutes)
app.use('/',messageRoutes)

module.exports = app