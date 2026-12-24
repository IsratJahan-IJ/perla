const prisma = require("../prismaClient");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");

// ─── GET PROFILE ─────────────────────────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        gender: true,
        dateOfBirth: true,
        email: true,
        username: true,
        bio: true,
        profilePicture: true,
        backgroundPicture: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Get task and wish stats
    const totalWishes = await prisma.wish.count({
      where: { userId: req.userId },
    });
    const doneWishes = await prisma.wish.count({
      where: { userId: req.userId, isCompleted: true },
    });
    const totalTasks = await prisma.task.count({
      where: { userId: req.userId },
    });
    const doneTasks = await prisma.task.count({
      where: { userId: req.userId, isCompleted: true },
    });

    res.status(200).json({
      user,
      stats: {
        totalWishes,
        doneWishes,
        pendingWishes: totalWishes - doneWishes,
        totalTasks,
        doneTasks,
        pendingTasks: totalTasks - doneTasks,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// ─── UPDATE PROFILE ───────────────────────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const { username, bio } = req.body;

    // Check if new username is taken by another user
    if (username) {
      const existing = await prisma.user.findUnique({ where: { username } });
      if (existing && existing.id !== req.userId) {
        return res.status(400).json({ message: "Username is already taken." });
      }
    }

    const updated = await prisma.user.update({
      where: { id: req.userId },
      data: {
        ...(username && { username }),
        ...(bio !== undefined && { bio }),
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
        email: true,
        bio: true,
        profilePicture: true,
        backgroundPicture: true,
      },
    });

    res.status(200).json({ message: "Profile updated.", user: updated });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// ─── UPLOAD PROFILE PICTURE ───────────────────────────────────────────────────
const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded." });
    }

    const filePath = `/uploads/${req.file.filename}`;

    await prisma.user.update({
      where: { id: req.userId },
      data: { profilePicture: filePath },
    });

    res
      .status(200)
      .json({ message: "Profile picture updated.", profilePicture: filePath });
  } catch (error) {
    console.error("Upload profile picture error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// ─── UPLOAD BACKGROUND PICTURE ────────────────────────────────────────────────
const uploadBackgroundPicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded." });
    }

    const filePath = `/uploads/${req.file.filename}`;

    await prisma.user.update({
      where: { id: req.userId },
      data: { backgroundPicture: filePath },
    });

    res
      .status(200)
      .json({
        message: "Background picture updated.",
        backgroundPicture: filePath,
      });
  } catch (error) {
    console.error("Upload background picture error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// ─── CHANGE PASSWORD ──────────────────────────────────────────────────────────
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({ where: { id: req.userId } });

    const passwordMatch = await bcrypt.compare(
      currentPassword,
      user.passwordHash,
    );
    if (!passwordMatch) {
      return res
        .status(400)
        .json({ message: "Current password is incorrect." });
    }

    const newHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: req.userId },
      data: { passwordHash: newHash },
    });

    res.status(200).json({ message: "Password changed successfully." });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// ─── DELETE ACCOUNT ───────────────────────────────────────────────────────────
const deleteAccount = async (req, res) => {
  try {
    await prisma.user.delete({ where: { id: req.userId } });
    res.status(200).json({ message: "Account deleted successfully." });
  } catch (error) {
    console.error("Delete account error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadProfilePicture,
  uploadBackgroundPicture,
  changePassword,
  deleteAccount,
};
