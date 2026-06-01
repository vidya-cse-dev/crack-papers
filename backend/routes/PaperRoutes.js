const express = require("express");
const router = express.Router();
const Paper = require("../models/Paper");

router.get("/", async (req, res) => {

try {

    const papers = await Paper.find();

    res.json(papers);

} catch (error) {

    res.status(500).json({
        message: error.message
    });

}

});

module.exports = router;
