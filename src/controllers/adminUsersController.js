const User = require("../models/userModel");
const getUsers = async (req, res) => {
    console.log("Admin users controller executed");

    try {
        const search = (req.query.search || "").trim();
        const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const filter = search
            ? { name: { $regex: safeSearch, $options: "i" } }
            : {};

        const information = await User.find(filter)
            .select("name email phone role")
            .sort({ _id: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: information.length,
            information
        });

    } catch (error) {
        console.error("Admin users controller error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch users"
        });
    }
};

module.exports = getUsers;