const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/authMiddleware");

const {authorize}= require("../middleware/roleMiddleware");

const { getMenu , changeAvailablity} = require("../controllers/menuController");

router.get("/", verifyToken, getMenu);
router.patch("/:id/availability", verifyToken ,authorize("staff") , changeAvailablity);

module.exports = router;