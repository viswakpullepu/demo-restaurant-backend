const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Order = require("../models/order");
const Menu = require("../models/menu");

router.post("/", async (req, res) => {
  const decremented = [];
  try {
    const { table_number, items } = req.body ?? {};
    const tableNum = Number(table_number);
    if (!Number.isInteger(tableNum) || tableNum <= 0) {
      return res.status(400).json({ message: "Valid positive integer table_number is required" });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "At least one order item is required" });
    }

    // Aggregate quantities per menu_id so duplicate line items cannot bypass stock checks
    const requestedQty = new Map();
    for (const item of items) {
      if (!item || !mongoose.Types.ObjectId.isValid(item.menu_id)) {
        return res.status(400).json({ message: "Invalid menu_id in order items" });
      }
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty <= 0) {
        return res.status(400).json({ message: "Item quantity must be a positive integer" });
      }
      const key = String(item.menu_id);
      requestedQty.set(key, (requestedQty.get(key) || 0) + qty);
    }

    let total_amount = 0;
    let max_prep_time = 0;
    const normalizedItems = [];

    for (const [menuId, qty] of requestedQty.entries()) {
      const updatedMenu = await Menu.findOneAndUpdate(
        { _id: menuId, is_available: true, stock_quantity: { $gte: qty } },
        { $inc: { stock_quantity: -qty, order_count: qty } },
        { new: true }
      );
      if (!updatedMenu) {
        for (const d of decremented) {
          await Menu.updateOne({ _id: d.menuId }, { $inc: { stock_quantity: d.qty, order_count: -d.qty } });
        }
        return res.status(400).json({ message: "Item not available or insufficient stock" });
      }
      decremented.push({ menuId, qty });
      total_amount += updatedMenu.price * qty;
      max_prep_time = Math.max(max_prep_time, updatedMenu.prep_time || 0);
      normalizedItems.push({ menu_id: menuId, quantity: qty });
    }

    const activeOrders = await Order.countDocuments({ status: { $in: ["New", "Preparing"] } });
    const estimated_time = max_prep_time + activeOrders * 5;

    const newOrder = await Order.create({
      table_number: tableNum,
      items: normalizedItems,
      total_amount,
      estimated_time,
    });

    res.json(newOrder);
  } catch (error) {
    for (const d of decremented) {
      await Menu.updateOne({ _id: d.menuId }, { $inc: { stock_quantity: d.qty, order_count: -d.qty } }).catch(() => {});
    }
    res.status(500).json({ message: "Error placing order" });
  }
});

module.exports = router;
