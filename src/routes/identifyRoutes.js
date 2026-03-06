const { Router } = require("express");
const { validateIdentifyBody } = require("../middleware/validateIdentify");
const { identify } = require("../controllers/identifyController");
const router = Router();
// POST /identify
router.post("/identify", validateIdentifyBody, identify);
module.exports = router;