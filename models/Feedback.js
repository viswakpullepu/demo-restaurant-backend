const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema({
order_id: String,
table_number: Number,
rating: Number,
food_rating: Number,
service_rating: Number,
comment: String,
created_at: {
type: Date,
default: Date.now
}
});

module.exports = mongoose.model("Feedback", feedbackSchema);