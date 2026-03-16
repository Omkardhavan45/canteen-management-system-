const db = require("../config/db");

exports.getMenu = async (req, res) => {
  const { role } = req.user;
  console.log(role);
  try {  
      const [rows] = await db.query(
        `SELECT id, name, price, isAvailable,image,category FROM menu_items ${role==="staff"?"":"WHERE isAvialable=true;"}`
      );
    
    res.status(200).json(rows);
  } catch (error) {
    console.error("Menu fetch error:", error);
    res.status(500).json({ message: "Failed to fetch menu" });
  }
};

exports.changeAvailablity = async (req, res) => {
  const { id } = req.params;
  const { isAvailable } = req.body;
  // req not res, correct spelling

  if (isAvailable === undefined) res.status(404).json({ error: "body not pass" });
  try {
    await db.query(
      `UPDATE menu_items SET isAvailable = ? WHERE id = ?;`,
      [isAvailable, id]
    );
    res.json({ success: true });           // always send a response
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update availability" });
  }
};