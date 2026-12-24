const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const protect = require("../middleware/authMiddleware");
const {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  uploadBackgroundPicture,
  changePassword,
  deleteAccount,
} = require("../controllers/userController");

// ─── Multer Setup (for image uploads) ────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueName = `${req.userId}_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const isValid = allowed.test(path.extname(file.originalname).toLowerCase());
    if (isValid) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  },
});

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET  /api/user/profile
router.get("/profile", protect, getProfile);

// PUT  /api/user/profile
router.put("/profile", protect, updateProfile);

// POST /api/user/profile-picture
router.post(
  "/profile-picture",
  protect,
  upload.single("profilePicture"),
  uploadProfilePicture,
);

// POST /api/user/background-picture
router.post(
  "/background-picture",
  protect,
  upload.single("backgroundPicture"),
  uploadBackgroundPicture,
);

// PUT  /api/user/change-password
router.put("/change-password", protect, changePassword);

// DELETE /api/user/delete-account
router.delete("/delete-account", protect, deleteAccount);

module.exports = router;
