require("dns").setDefaultResultOrder("ipv4first");
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const rideRoutes = require("./routes/rides");
const driverRoutes = require("./routes/drivers");
const authRoutes = require("./routes/authRoutes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/rides", rideRoutes);
app.use("/api/drivers", driverRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("Cab Booking Backend Running");
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});