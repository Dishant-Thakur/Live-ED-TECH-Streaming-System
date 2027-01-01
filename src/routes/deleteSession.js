const express = require('express');
const router = express.Router();

router.post("/auth/logout",(req,res)=>{
  req.session.destroy((error)=>{
    if (error){
            return res.status(500).json({
                success: false,
                message: "Logout failed"
            });
    }
    res.clearCookie("connect.sid", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

    return res.status(200).json({
            success: true,
            message: "Logout successful"
        });
  })
})

router.post("/auth/adminLogout",(req,res)=>{

  req.session.destroy((error)=>{
    if(error){
      return res.status(500).json({
        success:false,
        message:'Logout failed',
      })
    }
        res.clearCookie("connect.sid", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

    return res.status(200).json({
            success: true,
            message: "Admin logout successful"
        });
  })
})

module.exports = router;