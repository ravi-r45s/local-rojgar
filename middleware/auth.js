module.exports.isLoggedIn = (req, res, next) => {
    if (!req.session.userId) {
        return res.redirect("/auth/login");
    }
    next();
};

module.exports.isWorker = (req, res, next) => {
    if (req.session.role !== "worker") {
        return res.send("Access Denied");
    }
    next();
};