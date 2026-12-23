const express = require('express')
const router = express.Router()

const {createRequest, getRequest, sentRequest, ReceivedRequest, GetRequestById, UpdateStatus,handover,ReturnRequest} = require('../Controllers/requestControllers')
const {middleware,authmiddleware} = require('../middlewares/Authmiddleware')

router.post('/request',middleware,createRequest)
router.get('/request',middleware,authmiddleware,getRequest)
router.get('/request/sent',middleware,sentRequest)
router.get('/request/received', middleware, ReceivedRequest)
router.get('/request/:id', middleware, GetRequestById)
router.patch('/request/:id/status', middleware, UpdateStatus)
router.put('/request/:id/handover', middleware, handover)
router.put('/request/:id/return', middleware,ReturnRequest)

module.exports = router;