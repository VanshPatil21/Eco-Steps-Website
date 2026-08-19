const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const app = express();

// ---------- Middleware ----------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------- Serve uploads ----------
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---------- Routes ----------
app.use('/api/auth', require('./routes/auth'));
app.use('/api/challenges', require('./routes/challenges'));
app.use('/api/users', require('./routes/users'));

// ---------- Admin Routes ----------
const adminRoutes = require("./routes/admin");
app.use("/api/admin", adminRoutes);

// ---------- MongoDB ----------
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) { 
  console.error('❌ MONGO_URI missing in .env'); 
  process.exit(1); 
}

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => { console.error('❌ MongoDB connection error:', err.message); process.exit(1); });

// ---------- Create Admin ----------
async function createAdminUser() {
  try {
    const adminEmail = "admin@ecosteps.com";
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) return console.log("✅ Admin user exists");

    const hashedPassword = await bcrypt.hash("admin@123", 10);
    const adminUser = new User({
      name: "Admin User",
      username: "admin",
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
      ecoCoins: 0,
      completedChallenges: [],
      proofs: [],
      streak: 0
    });
    await adminUser.save();
    console.log("✅ Admin created: admin@ecosteps.com / admin@123");
  } catch (err) {
    console.error("❌ Error creating admin:", err.message);
  }
}

mongoose.connection.once('open', () => createAdminUser());

// ---------- Start Server ----------
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
