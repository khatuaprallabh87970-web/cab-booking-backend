const express = require("express");
const router = express.Router();
const supabase = require("../supabaseClient");

// Stripe
const Stripe = require("stripe");
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);


// Get all rides
router.get("/all", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("rides")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return res.status(500).json(error);
    }

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});


// Get pending rides
router.get("/pending", async (req, res) => {
  const { data, error } = await supabase
    .from("rides")
    .select("*")
    .eq("status", "pending");

  if (error) {
    return res.status(500).json(error);
  }

  res.json(data);
});


// Assign driver
router.put("/assign/:rideId", async (req, res) => {
  const { rideId } = req.params;
  const { driver_id } = req.body;

  const { data, error } = await supabase
    .from("rides")
    .update({
      driver_id,
      driver_name: "Rahul Sharma",
      driver_phone: "9876543210",
      car_name: "Swift Dzire",
      status: "accepted",
    })
    .eq("id", rideId)
    .select();

  if (error) return res.status(500).json(error);

  res.json(data);
});


router.put("/accept/:rideId", async (req, res) => {
  try {

    const rideId = req.params.rideId;
    const { driverId } = req.body;

    const { data, error } = await supabase
      .from("rides")
      .update({
        driver_id: driverId,
        status: "accepted"
      })
      .eq("id", rideId)
      .select();

    if (error) {
      console.log("Supabase Error:", error);
      return res.status(500).json(error);
    }

    res.json(data);

  } catch (err) {
    console.log("Server error:", err);
    res.status(500).json({ error: "Server error" });
  }
});


// Update ride status
router.put("/status/:rideId", async (req, res) => {
  const { rideId } = req.params;
  const { status } = req.body;

  const { data, error } = await supabase
    .from("rides")
    .update({ status })
    .eq("id", rideId)
    .select();

  if (error) return res.status(500).json(error);

  res.json(data);
});


router.get("/driver/:driverId", async (req, res) => {
  const { driverId } = req.params;

  const { data, error } = await supabase
    .from("rides")
    .select("*")
    .eq("driver_id", driverId)
    .in("status", ["accepted", "ongoing"]);

  if (error) return res.status(500).json(error);

  res.json(data);
});


// Create ride
router.post("/create", async (req, res) => {
  const { rider_id, pickup_location, dropoff_location, fare } = req.body;

  const { data, error } = await supabase
    .from("rides")
    .insert([
      {
        rider_id,
        pickup_location,
        dropoff_location,
        fare,
        status: "pending"
      }
    ])
    .select();

  if (error) return res.status(500).json(error);

  res.json(data);
});


router.put("/location/:rideId", async (req, res) => {
  const { rideId } = req.params;
  const { lat, lng } = req.body;

  const { data, error } = await supabase
    .from("rides")
    .update({
      driver_lat: lat,
      driver_lng: lng
    })
    .eq("id", rideId)
    .select();

  if (error) return res.status(500).json(error);

  res.json(data);
});


// Start ride
router.put("/start/:id", async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("rides")
    .update({ status: "ongoing" })
    .eq("id", id)
    .select();

  if (error) return res.status(500).json(error);

  res.json(data);
});


// Complete ride
router.put("/complete/:id", async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("rides")
    .update({ status: "completed" })
    .eq("id", id)
    .select();

  if (error) return res.status(500).json(error);

  res.json(data);
});


// Rate ride
router.put("/rate/:rideId", async (req, res) => {
  const { rideId } = req.params;
  const { rating } = req.body;

  const { data, error } = await supabase
    .from("rides")
    .update({ rating })
    .eq("id", rideId)
    .select();

  if (error) {
    return res.status(500).json(error);
  }

  res.json(data);
});

router.put("/pay/:rideId", async (req, res) => {
  const { rideId } = req.params;

  try {
    const { data, error } = await supabase
      .from("rides")
      .update({
        payment_status: "paid"
      })
      .eq("id", rideId)
      .select();

    if (error) {
      console.error(error);
      return res.status(500).json(error);
    }

    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Payment update failed" });
  }
});

/* ==============================
   STRIPE PAYMENT ROUTE
============================== */

router.post("/create-checkout-session", async (req, res) => {
  const { rideId, amount } = req.body;

  try {

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: "Cab Ride Payment",
            },
            unit_amount: amount * 100,
          },
          quantity: 1,
        },
      ],
      success_url: "http://localhost:3000/payment-success",
      cancel_url: "http://localhost:3000/book",
    });

    res.json({ url: session.url });

  } catch (error) {
    console.error("Stripe Error:", error);
    res.status(500).json({ error: "Stripe error" });
  }
});


module.exports = router;