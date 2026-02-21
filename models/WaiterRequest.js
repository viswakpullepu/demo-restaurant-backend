const mongoose = require("mongoose");

const waiterRequestSchema = new mongoose.Schema({
table_number: Number,
status: {
type: String,
default: "Pending"
},
created_at: {
type: Date,
default: Date.now
}
});

module.exports = mongoose.model("WaiterRequest", waiterRequestSchema);

Save.