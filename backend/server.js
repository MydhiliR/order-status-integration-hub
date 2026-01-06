const express = require("express");
const path = require("path");

const {
  initializeOrders,
  getAllOrders,
  getOrderById,
  getOrdersByStatus
} = require("./orderService");

const app = express();
const PORT = 3000;

/**
 * Serve frontend static files
 */
app.use(express.static(path.join(__dirname, "../frontend")));

/**
 * Health check endpoint
 */
app.get("/api/health", (req, res) => {
  res.json({ status: "UP" });
});

/**
 * Get all orders (unified format)
 */
app.get("/api/orders", (req, res) => {
  res.json(getAllOrders());
});

/**
 * Search orders by normalized status
 * IMPORTANT: This must come BEFORE /:orderId
 */
app.get("/api/orders/search", (req, res) => {
  const { status } = req.query;

  if (!status) {
    return res.status(400).json({
      error: "Query parameter 'status' is required"
    });
  }

  const results = getOrdersByStatus(status);
  res.json(results);
});

/**
 * Get order by ID (from either system)
 * IMPORTANT: This must be LAST to avoid route conflicts
 */
app.get("/api/orders/:orderId", (req, res) => {
  const order = getOrderById(req.params.orderId);

  if (!order) {
    return res.status(404).json({
      error: "Order not found"
    });
  }

  res.json(order);
});

/**
 * Initialize data and start server
 */
initializeOrders()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error("Failed to initialize orders:", err);
  });
