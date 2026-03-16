const express = require("express");
const router = express.Router();
const {authorize}= require("../middleware/roleMiddleware");
const {
  createOrder,
  payOrder,
  deleteOrder,
  getMyOrders,
  getOrderById,
  getOrderByStatus ,
  changeStatusById

} = require("../controllers/orderController");

const { verifyToken } = require("../middleware/authMiddleware");

router.post("/create", verifyToken, createOrder);
router.post("/pay/:orderId", verifyToken, payOrder);
router.delete("/delete/:orderId", verifyToken, deleteOrder);
router.get("/my", verifyToken, getMyOrders);
router.get("/:orderId", verifyToken, getOrderById);
router.get("/staff/order" , verifyToken,authorize("staff"),getOrderByStatus)
router.patch(`/staff/order/:orderId/status` , verifyToken , authorize("staff"), changeStatusById)
module.exports = router;

 