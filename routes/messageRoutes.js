const express = require('express')
const router = express.Router()

const {SendMessage,GetMessages} = require('../Controllers/messageControllers')
const {middleware} = require('../middlewares/Authmiddleware')

router.post('/request/:id/messages',middleware,SendMessage)
router.get('/request/:id/messages',middleware,GetMessages)

module.exports = router