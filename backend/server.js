const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const authRoutes = require("./routes/authRoutes");
const PaperRoutes = require("./routes/PaperRoutes");
require("dotenv").config();

const app = express();
const uiPath = path.join(
    __dirname,
    "..",
    "crack-papers-ui-update",
    "backend",
    "public"
);

app.use(cors());
app.use(express.json());

app.use(express.static(uiPath));

mongoose
.connect(process.env.MONGO_URI)
.then(() => {
console.log("MongoDB Connected");
})
.catch((err) => {
console.log(err);
});

app.get("/", (req, res) => {
    res.sendFile(path.join(uiPath, "login.html"));
});

app.use("/api/auth", authRoutes);
app.use("/api/papers",PaperRoutes);
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);
app.listen(process.env.PORT || 5000, () => {
console.log("Server Running");
});
