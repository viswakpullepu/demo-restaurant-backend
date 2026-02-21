const mongoose = require("mongoose");

const inventoryLogSchema = new mongoose.Schema({
item_id: String,
quantity_changed: Number,
change_type: String,
timestamp: {
type: Date,
default: Date.now
}
});

module.exports = mongoose.model("InventoryLog", inventoryLogSchema);