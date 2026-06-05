const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

mongoose.connect("mongodb://localhost:27017/rentease")
    .then(async () => {
        console.log("MongoDB connected");

        // Check if admin exists
        // Check if admin exists
        const exists = await User.findOne({ email: "admin@rentease.com" });
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("admin123", salt);

        if (exists) {
            exists.password = hashedPassword;
            await exists.save();
            console.log("Admin password RESET to: admin123");
            process.exit();
        }

        const admin = new User({
            username: "Super Admin",
            email: "admin@rentease.com",
            password: hashedPassword,
            role: "admin"
        });

        try {
            await admin.save();
            console.log("Admin created: admin@rentease.com / admin123");
        } catch (e) {
            console.error("Error creating admin (Did you update User Enum?):", e.message);
        }
        process.exit();
    })
    .catch(err => console.log(err));
