const User = require("../models/userModel");
const Course = require("../models/coursesModel");

async function getUsersData(req,res,next){
    const total_users = await User.countDocuments({
        role:"user",
    });

 const users_information = await User.find().select("name phone role");

    const total_courses = await Course.countDocuments();
     return res.status(200).json({
            success:true,
            count:total_users,
            courses:total_courses,
            information:users_information,
        })    
   }
module.exports = getUsersData;