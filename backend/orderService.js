const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

const STATUS_MAP_A = {
  PEND: "Pending",
  PROC: "Processing",
  SHIP: "Shipped",
  COMP: "Completed",
  CANC: "Cancelled"
};

const STATUS_MAP_B = {
  1: "Pending",
  2: "Processing",
  3: "Shipped",
  4: "Completed",
  5: "Cancelled"
};

let unifiedOrders = [];

function loadSystemA() {
  const filePath = path.join(__dirname, "../data/system_a_orders.json");
  const raw = JSON.parse(fs.readFileSync(filePath));
  return raw.map(o => ({
    orderId: o.orderID,
    sourceSystem: "SystemA",
    customerName: o.customer,
    orderDate: o.orderDate,
    totalAmount: o.totalAmount,
    status: STATUS_MAP_A[o.status] || "Unknown"
  }));
}

function loadSystemB() {
  const filePath = path.join(__dirname, "../data/system_b_orders.csv");

  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", row => {
        if (!row.date_placed || !row.order_num) return;

        const [m, d, y] = row.date_placed.split("/");

        results.push({
          orderId: row.order_num,
          sourceSystem: "SystemB",
          customerName: row.client_name,
          orderDate: `${y}-${m.padStart(2,"0")}-${d.padStart(2,"0")}`,
          totalAmount: parseFloat(row.total),
          status: STATUS_MAP_B[row.order_status] || "Unknown"
        });
      })
      .on("end", () => resolve(results))
      .on("error", reject);
  });
}

async function initializeOrders() {
  unifiedOrders = [...loadSystemA(), ...(await loadSystemB())];
}

function getAllOrders() {
  return unifiedOrders;
}

function getOrderById(id) {
  return unifiedOrders.find(o => o.orderId === id);
}

function getOrdersByStatus(status) {
  return unifiedOrders.filter(
    o => o.status.toLowerCase() === status.toLowerCase()
  );
}

module.exports = {
  initializeOrders,
  getAllOrders,
  getOrderById,
  getOrdersByStatus
};