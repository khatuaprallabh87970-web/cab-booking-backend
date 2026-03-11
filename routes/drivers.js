const express = require("express");
const router = express.Router();
const supabase = require("../supabaseClient");

/* CREATE DRIVER */
router.post("/create", async (req, res) => {
  const { user_id, vehicle_type, vehicle_number, license_number } = req.body;

  const { data, error } = await supabase
    .from("drivers")
    .insert([
      {
        user_id,
        vehicle_type,
        vehicle_number,
        license_number,
        is_available: true,
      },
    ])
    .select();

  if (error) return res.status(500).json(error);

  res.json(data);
});

/* GET AVAILABLE DRIVERS */
router.get("/available", async (req, res) => {
  const { data, error } = await supabase
    .from("drivers")
    .select("*")
    .eq("is_available", true);

  if (error) return res.status(500).json(error);

  res.json(data);
});

/* SET DRIVER AVAILABILITY */
router.put("/availability/:id", async (req, res) => {
  const { id } = req.params;
  const { is_available } = req.body;

  const { data, error } = await supabase
    .from("drivers")
    .update({ is_available })
    .eq("id", id)
    .select();

  if (error) return res.status(500).json(error);

  res.json(data);
});

module.exports = router;