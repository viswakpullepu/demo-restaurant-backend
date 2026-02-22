const express = require("express");
const router = express.Router();
const Order = require("../models/order");
const Menu = require("../models/Menu");

router.post("/", async (req, res) => {
try {
const { table_number, items } = req.body;
let total_amount = 0;
let max_prep_time = 0;

for (let item of items) {
  const menuItem = await Menu.findById(item.menu_id);

  if (!menuItem || menuItem.stock_quantity < item.quantity) {
    return res.status(400).json({ message: "Item not available" });
  }

  total_amount += menuItem.price * item.quantity;
  max_prep_time = Math.max(max_prep_time, menuItem.prep_time);

  menuItem.stock_quantity -= item.quantity;
  menuItem.order_count += item.quantity;

  await menuItem.save();
}

const activeOrders = await Order.countDocuments({ status: "Preparing" });
const estimated_time = max_prep_time + activeOrders * 5;

const newOrder = await Order.create({
  table_number,
  items,
  total_amount,
  estimated_time
});

res.json(newOrder);
} catch (error) {
res.status(500).json({ message: "Error placing order" });
}
});

module.exports = router;
