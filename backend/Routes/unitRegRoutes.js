const express = require("express");
const router = express.Router();
const {
 registerUnits,
 getMyRegistrations
} = require("../Controllers/unitRegistration");

router.put("/register-units", registerUnits);
router.get("/my", getMyRegistrations);
router.post("/", registerUnits);

module.exports = router;