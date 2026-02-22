const express = require("express");
const router = express.Router();
const Menu = require("../models/menu");

router.get("/", async (req, res) => {
try {
const menu = await Menu.find({ is_available: true });
res.json(menu);
} catch (error) {
res.status(500).json({ message: "Error fetching menu" });
}
});

module.exports = router;
