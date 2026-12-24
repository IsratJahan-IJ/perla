const prisma = require("../prismaClient");

// ─── GET ALL WISHES ───────────────────────────────────────────────────────────
const getWishes = async (req, res) => {
  try {
    const wishes = await prisma.wish.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json(wishes);
  } catch (error) {
    console.error("Get wishes error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// ─── CREATE WISH ──────────────────────────────────────────────────────────────
const createWish = async (req, res) => {
  try {
    const { wishText } = req.body;

    if (!wishText || wishText.trim() === "") {
      return res.status(400).json({ message: "Wish text is required." });
    }

    const wish = await prisma.wish.create({
      data: {
        userId: req.userId,
        wishText: wishText.trim(),
      },
    });

    res.status(201).json(wish);
  } catch (error) {
    console.error("Create wish error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// ─── UPDATE WISH ──────────────────────────────────────────────────────────────
const updateWish = async (req, res) => {
  try {
    const { id } = req.params;
    const { wishText, isCompleted, highlightColor } = req.body;

    const wish = await prisma.wish.findUnique({ where: { id } });

    if (!wish || wish.userId !== req.userId) {
      return res.status(404).json({ message: "Wish not found." });
    }

    const updated = await prisma.wish.update({
      where: { id },
      data: {
        ...(wishText !== undefined && { wishText }),
        ...(isCompleted !== undefined && { isCompleted }),
        ...(highlightColor !== undefined && { highlightColor }),
      },
    });

    res.status(200).json(updated);
  } catch (error) {
    console.error("Update wish error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// ─── DELETE WISH ──────────────────────────────────────────────────────────────
const deleteWish = async (req, res) => {
  try {
    const { id } = req.params;

    const wish = await prisma.wish.findUnique({ where: { id } });

    if (!wish || wish.userId !== req.userId) {
      return res.status(404).json({ message: "Wish not found." });
    }

    await prisma.wish.delete({ where: { id } });

    res.status(200).json({ message: "Wish deleted." });
  } catch (error) {
    console.error("Delete wish error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

module.exports = { getWishes, createWish, updateWish, deleteWish };
