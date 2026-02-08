import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Stripe from "stripe";

dotenv.config();

const app = express();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// 1) WEBHOOK route ΠΡΙΝ από express.json()
app.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  (req, res) => {
    const sig = req.headers["stripe-signature"];
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err) {
      console.error("❌ Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // ✅ Handle paid event
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      // session.id, session.customer_email, session.amount_total, session.payment_status
      console.log("✅ PAID:", {
        sessionId: session.id,
        email: session.customer_email,
        amountTotal: session.amount_total,
        paymentStatus: session.payment_status,
      });

      // Optional: mark as paid (in-memory demo)
      paidSessions.add(session.id);
    }

    res.json({ received: true });
  }
);

// 2) Normal middleware AFTER webhook
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Demo in-memory store (για dev)
const paidSessions = new Set();

// Create Checkout Session (one-time)
app.post("/create-checkout-session", async (req, res) => {
  try {
    const { customerEmail } = req.body;

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: customerEmail || undefined,
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: "Agency Google Ads Operating System",
              description: "Digital SOPs + templates for agency owners managing Google Ads",
            },
            unit_amount: 20000, // €200.00
          },
          quantity: 1,
        },
      ],
      success_url: "http://localhost:5173/thank-you?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: "http://localhost:5173/checkout",
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Server error" });
  }
});

// Endpoint για να επιβεβαιώνει το frontend ότι η session είναι paid
app.get("/checkout-session/:id", async (req, res) => {
  try {
    const sessionId = req.params.id;

    // Option A: trust webhook memory (dev)
    if (paidSessions.has(sessionId)) {
      return res.json({ paid: true });
    }

    // Option B: also retrieve from Stripe API (stronger)
    const session = await stripe.checkout.sessions.retrieve(sessionId); // :contentReference[oaicite:2]{index=2}
    const paid =
      session.payment_status === "paid" || session.status === "complete";

    // cache it
    if (paid) paidSessions.add(sessionId);

    res.json({ paid, payment_status: session.payment_status, status: session.status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Server error" });
  }
});

app.listen(4242, () => console.log("✅ Stripe server on http://localhost:4242"));
