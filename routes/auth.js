const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const User = require("../models/User");

// register
router.post("/register", async (req, res) => {
    const { email, password, role } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
        email,
        password: hashedPassword,
        role
    });

    req.session.userId = user._id;
    req.session.role = user.role;
    req.session.email = user.email;

    if(role == "user") {
    return res.redirect("/");
} else {
    return res.redirect("/workers/add");   // ❌ render nahi, redirect
}
    // res.render("addWorker",{email});
});

router.get("/login",(req,res)=>{
    res.render("login");
});

router.get("/register",(req,res)=>{
    res.render("register");
});

// login
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) return res.render("userNotFound");

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) return res.render("wrongPasswordPage");

    req.session.userId = user._id;
    req.session.role = user.role;
    req.session.email = user.email;

    if (user.role === "worker") {
        res.redirect("/workers/dashboard");
    } else {
        res.redirect("/");
    }
});

// logout
router.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/");
});

module.exports = router;