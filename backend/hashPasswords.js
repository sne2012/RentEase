// hashPasswords.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User"); // adjust path if needed

mongoose.connect("mongodb://localhost:27017/rentease")
  .then(async () => {
    console.log("MongoDB connected");

    const users = await User.find();
    for (let u of users) {
      if (u.password.length < 60) { // not hashed yet
        u.password = await bcrypt.hash(u.password, 10);
        await u.save();
        console.log(`Password hashed for: ${u.email}`);
      }
    }

    console.log("All passwords updated!");
    process.exit();
  })
  .catch(err => console.log(err));
