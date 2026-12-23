const express =  require('express')
const router = express.Router()

const {addItem, GetItems,GetMyItem, GetItemsId, getItemsByName, updatesItemsId, updateSomeItemById, deleteItemsById, toggleItemLike} = require('../Controllers/itemControllers')
const {middleware} = require('../middlewares/Authmiddleware')


router.post('/addItem',middleware,addItem)
router.get('/items',middleware,GetItems)
router.get('/myitems',middleware,GetMyItem)
router.get('/items:id',middleware,GetItemsId)
router.get('/items/name/:name',middleware,getItemsByName)
router.put('/items/:id/like', middleware, toggleItemLike)
router.put('/items/:id', middleware,updatesItemsId)
router.patch('/items/:id', middleware,updateSomeItemById)
router.delete('/items/:id', middleware,deleteItemsById)

module.exports =router;