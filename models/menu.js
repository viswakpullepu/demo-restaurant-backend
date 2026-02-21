const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema({
category: String,
name: String,
description: String,
price: Number,
prep_time: Number,
stock_quantity: Number,
low_stock_threshold: Number,
order_count: {
type: Number,
default: 0
},
tags: [String],
is_available: {
type: Boolean,
default: true
}
});

module.exports = mongoose.model("Menu", menuSchema);