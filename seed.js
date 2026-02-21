require("dotenv").config();
const mongoose = require("mongoose");
const Menu = require("./models/Menu");

mongoose.connect(process.env.MONGO_URI)
.then(async () => {

await Menu.create({
category: "Main Course",
name: "Butter Chicken",
description: "Creamy tomato curry with chicken",
price: 320,
prep_time: 15,
stock_quantity: 50,
low_stock_threshold: 5,
tags: ["high protein", "comfort food"]
});

console.log("Test Menu Item Added");
process.exit();
});