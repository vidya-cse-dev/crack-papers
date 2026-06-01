const express = require("express");
const router = express.Router();
const User = require("../models/User");

// REGISTER
router.post("/register", async (req, res) => {

    try {

        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if(existingUser){
            return res.status(400).json({
                message:"Email already registered"
            });
        }

        const user = new User({
            name,
            email,
            password
        });

        await user.save();

        res.json({
            message:"User Registered Successfully"
        });

    } catch(error){

        res.status(500).json({
            message:error.message
        });

    }

});

// LOGIN
router.post("/login", async (req,res)=>{

    try{

        const { email,password } = req.body;

        const user = await User.findOne({
            email,
            password
        });

        if(!user){

            return res.status(401).json({
                message:"Invalid Email or Password"
            });

        }

        res.json({
            message:"Login Successful"
        });

    }catch(error){

        res.status(500).json({
            message:error.message
        });

    }

});

module.exports = router;