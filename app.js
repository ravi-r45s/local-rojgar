require('dotenv').config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const session = require("express-session");
const PORT = process.env.PORT || 3000;

// MONGO_URI = "mongodb+srv://123raviranjanmishra_db_user:qBzXoDW5phWs305e@cluster0.sbyta3i.mongodb.net/rojgar"

const app = express();

// middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// static
app.use(express.static(path.join(__dirname, "public")));

// DB
// mongoose.connect("mongodb://127.0.0.1:27017/rojgar")
// .then(()=> console.log("DB Connected"))
// .catch(err => console.log(err));

require('dotenv').config();

console.log("MONGO_URI =", process.env.MONGO_URI);
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("DB Connected ✅"))
.catch(err => console.log(err));

// session
app.use(session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: false
}));

// routes
const workerRoute = require("./routes/worker");
app.use("/workers", workerRoute);

const authRoute = require("./routes/auth");
app.use("/auth", authRoute);

const User = require("./models/User.js");
const {isLoggedIn} = require("./middleware/auth.js");
// home

const isWorker = (req, res, next) => {
    if (req.session.role === "user") {
        return next();
    }
    return res.status(403).send("Access Denied");
};
app.get("/",isLoggedIn,isWorker, async(req, res) => {
    let userId = req.session.userId;
        res.render("home",{userId});
});

app.get("/about",(req,res)=>{
    res.render("about");
});

app.get("/help",(req,res)=>{
    res.render("help");
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});