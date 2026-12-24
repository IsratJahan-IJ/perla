const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  getWishes,
  createWish,
  updateWish,
  deleteWish,
} = require("../controllers/wishController");

// GET    /api/wishes       → get all wishes
router.get("/", protect, getWishes);

// POST   /api/wishes       → create a wish
router.post("/", protect, createWish);

// PUT    /api/wishes/:id   → update a wish
router.put("/:id", protect, updateWish);

// DELETE /api/wishes/:id   → delete a wish
router.delete("/:id", protect, deleteWish);

module.exports = router;
