const express = require("express");
const router = express.Router();
const Worker = require("../models/workerModel");
const { isLoggedIn, isWorker } = require("../middleware/auth");
// const Worker = require("../models/workerModel");
const multer = require("multer");
const path = require("path");

// storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/uploads");   // folder create karna
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({ storage });

// nearby workers
router.get("/", async (req, res) => {
    try {
        const { lat, lng, skill } = req.query;

        if (!lat || !lng) {
            return res.json([]);
        }

        let query = {
            location: {
                $near: {
                    $geometry: {
                        type: "Point",
                        coordinates: [parseFloat(lng), parseFloat(lat)]
                    },
                    $maxDistance: 5000
                }
            }
        };

        if (skill) query.skill = skill;

        const workers = await Worker.find(query);
        res.json(workers);

    } catch (err) {
        res.status(500).send("Server Error");
    }
});

// form page
router.get("/add", isLoggedIn, (req, res) => {
    res.render("addWorker");   // ✅ no email needed now
});

// dashboard
// router.get("/dashboard", isLoggedIn, async (req, res) => {
//     const worker = await Worker.findOne({ userId: req.session.userId });

//     if (!worker) {
//         return res.redirect("/workers/add");
//     }

//     res.render("dashboard", {
//         name: worker.name,
//         phone: worker.phone,
//         skill: worker.skill,
//         email: req.session.email
//     });
// });

router.get("/dashboard", isLoggedIn, async (req, res) => {
    const worker = await Worker.findOne({ userId: req.session.userId });

    res.render("dashboard", {
        name: worker.name,
        phone: worker.phone,
        skill: worker.skill,
        email: req.session.email,
        image: worker.image   // 🔥 important
    });
});

// form submit
// router.post("/add", async (req, res) => {
//     try {
//         const { name, skill, phone, lat, lng } = req.body;

//         if (!lat || !lng) {
//             return res.send("Location required");
//         }

//         await Worker.create({
//             name,
//             skill,
//             phone,
//             userId: req.session.userId,
//             location: {
//                 type: "Point",
//                 coordinates: [parseFloat(lng), parseFloat(lat)]
//             }
//         });

//         res.render("dashboard", {
//             name,
//             skill,
//             phone,
//             email: req.session.email
//         });

//     } catch (err) {
//         res.status(500).send("Server Error");
//     }
// });

router.post("/add", upload.single("image"), async (req, res) => {
    try {
        const { name, skill, phone, lat, lng } = req.body;

        const worker = await Worker.create({
            name,
            skill,
            phone,
            userId: req.session.userId,
            image: req.file.filename,   // 🔥 important
            location: {
                type: "Point",
                coordinates: [parseFloat(lng), parseFloat(lat)]
            }
        });

        res.redirect("/workers/dashboard");

    } catch (err) {
        res.status(500).send("Server Error");
    }
});

router.post("/update-coordinates", async (req, res) => {
    try {
        const { lat, lng } = req.body;

        await Worker.findOneAndUpdate(
            { userId: req.session.userId },   // 🔥 important
            {
                location: {
                    type: "Point",
                    coordinates: [parseFloat(lng), parseFloat(lat)]
                }
            }
        );

        res.redirect("/workers/dashboard");

    } catch (err) {
        res.status(500).send("Error updating location");
    }
});

module.exports = router;