const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { getHistory, getHistoryByOperationId } = require("../controllers/historyController");

const router = express.Router();

router.use(protect);

router.get("/", getHistory);
router.get("/:operationId", getHistoryByOperationId);

module.exports = router;
