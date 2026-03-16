const db = require("../config/db");

// ─── Helper: attach items to an array of orders ───────────────────────────────
const attachItems = async (orders) => {
  for (const order of orders) {
    const [items] = await db.query(
      `SELECT * FROM order_items WHERE order_id = ?`,
      [order.id]
    );
    order.items = items;
  }
  return orders;
};

// ─── Create Order ─────────────────────────────────────────────────────────────
exports.createOrder = async (req, res) => {
  const { items } = req.body;
  const userId = req.user.id;
  console.log(userId);

  if (!items || items.length === 0) {
    return res.status(400).json({ message: "Cart is empty" });
  }

  const connection = await db.getConnection();
  await connection.beginTransaction();

  try {
    const ids = items.map((i) => i.menuItemId);
    const [menuRows] = await connection.query(
      `SELECT * FROM menu_items WHERE id IN (?) AND isAvailable=true`,
      [ids]
    );

    if (menuRows.length !== items.length) {
      throw new Error("Invalid or unavailable items");
    }

    let totalAmount = 0;
    const orderItemsData = [];

    for (let item of items) {
      const menuItem = menuRows.find((m) => m.id === item.menuItemId);
      const subtotal = menuItem.price * item.quantity;
      totalAmount += subtotal;
      orderItemsData.push([
        menuItem.id,
        menuItem.name,
        menuItem.price,
        item.quantity,
        subtotal,
      ]);
    }

    const [orderResult] = await connection.query(
      `INSERT INTO orders (user_id, total_amount, expires_at)
       VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))`,
      [userId, totalAmount]
    );

    const orderId = orderResult.insertId;

    for (let data of orderItemsData) {
      await connection.query(
        `INSERT INTO order_items (order_id, menu_item_id, name, price, quantity, subtotal)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [orderId, ...data]
      );
    }

    await connection.commit();
    res.status(201).json({
      orderId,
      totalAmount,
      message: "Order created. Complete payment within 10 minutes.",
    });
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ message: err.message });
  } finally {
    connection.release();
  }
};

// ─── Pay Order ────────────────────────────────────────────────────────────────
exports.payOrder = async (req, res) => {
  const { orderId } = req.params;
  const userId = req.user.id;

  try {
    const [rows] = await db.query(
      `SELECT * FROM orders WHERE id = ? AND user_id = ?`,
      [orderId, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = rows[0];

    if (order.status !== "pending") {
      return res.status(400).json({ message: "Order not payable" });
    }

    if (new Date(order.expires_at) < new Date()) {
      await db.query(
        `UPDATE orders SET status = 'expired' WHERE id = ?`,
        [orderId]
      );
      return res.status(400).json({ message: "Order expired" });
    }

    const paymentId = "PAY_" + Date.now();
    await db.query(
  `UPDATE orders
   SET status = 'paid',
       payment_id = ?,
       expires_at = DATE_ADD(CURDATE(), INTERVAL 1 DAY)
   WHERE id = ?`,
  [paymentId, orderId]
);

    res.json({ message: "Payment successful", paymentId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Delete Order ─────────────────────────────────────────────────────────────
exports.deleteOrder = async (req, res) => {
  const { orderId } = req.params;
  const userId = req.user.id;

  try {

    const [result] = await db.query(
      `DELETE FROM orders
       WHERE id = ?
       AND user_id = ?
       AND status = 'pending'`,
      [orderId, userId]
    );

    if (!result.affectedRows) {
      return res.status(400).json({
        message: "Order cannot be deleted"
      });
    }

    res.status(200).json({
      message: "Order deleted successfully"
    });

  } catch (err) {

    console.error("Delete order error:", err);

    res.status(500).json({
      message: "Internal server error"
    });

  }
};
  
 // expired check 
 const expireOrders = async () => {
  await db.query(`
    UPDATE orders SET status='expired' WHERE expires_at < NOW() AND status ='paid'`);
  
  await db.query(`
    DELETE FROM orders WHERE status ='pending' AND expires_at < NOW();`);
};

// ─── Get My Orders (with items nested) ───────────────────────────────────────
exports.getMyOrders = async (req, res) => {
  const userId = req.user.id;

  try {
    // Auto-expire pending orders
    expireOrders();

    const [orders] = await db.query(
      `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
      [userId]
    );

    // FIX 1: Attach items[] to every order before sending
    const ordersWithItems = await attachItems(orders);
    res.json(ordersWithItems);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Get Order By ID (with items nested) ─────────────────────────────────────
exports.getOrderById = async (req, res) => {
  const { orderId } = req.params;
  const userId = req.user.id;

  try {

    expireOrders();

    const [orders] = await db.query(
      `SELECT * FROM orders WHERE id = ? AND user_id = ?`,
      [orderId, userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const [items] = await db.query(
      `SELECT * FROM order_items WHERE order_id = ?`,
      [orderId]
    );

    // FIX 2: Return order with items nested inside, not as separate keys
    const fullOrder = { ...orders[0], items };
    res.json(fullOrder);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─── Get Paid Orders (admin, with items nested) ───────────────────────────────
exports.getOrderByStatus = async (req, res) => {
  try {
    await expireOrders();

    const { status } = req.query;
     
    if (!status) {
  return res.status(400).json({ message: "Status is required" });
}

    const [orders] = await db.query(
      `SELECT * FROM orders WHERE status = ? ORDER BY created_at ASC`,
      [status]
    );

    const ordersWithItems = await attachItems(orders);

    res.json(ordersWithItems);
    console.log(ordersWithItems);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.changeStatusById = async (req, res) => {
  try {
    await expireOrders();
    const { orderId } = req.params;
    const { status } = req.body;
    
    const [result] = await db.query(
      `UPDATE orders SET status = ? WHERE id = ? AND status!='completed'`,
      [status, orderId]
    );

    // ✅ Check if any row was actually updated
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Order not fund" });
    }

    // ✅ Send success response (was missing entirely)
    res.json({ message: "Order status updated successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  } // ✅ Close the try-catch properly
};
  