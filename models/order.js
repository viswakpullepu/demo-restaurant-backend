const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
table_number: Number,
items: Array,
total_amount: Number,
status: {
type: String,
default: "New"
},
estimated_time: Number,
created_at: {
type: Date,
default: Date.now
}
});

module.exports = mongoose.model("Order", orderSchema);