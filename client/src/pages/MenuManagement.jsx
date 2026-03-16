import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axios";
import "../styles/menuManagement.css";

const MenuManagement = () => {

  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");

  // Fetch menu items
  const fetchMenu = async () => {
    try {
      const res = await axios.get("/menu");
      setItems(res.data);
    } catch (err) {
      console.error("Menu fetch error:", err);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  // Toggle availability
  const toggleAvailability = async (id, currentStatus) => {

    try {

      await axios.patch(`/menu/${id}/availability`, {
        isAvailable: !currentStatus
      });

      setItems(prev =>
        prev.map(item =>
          item.id === id
            ? { ...item, isAvailable: !currentStatus }
            : item
        )
      );

    } catch (err) {
      console.error("Availability update failed:", err);
    }

  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="menu-page">

      {/* Header */}
      <div className="menu-header">

        <div>
          <h2>Menu Management</h2>
          <p>Manage availability of canteen items</p>
        </div>

        <button
          className="back-btn"
          onClick={() => navigate("/staff")}
        >
          ← Back
        </button>

      </div>

      {/* Search */}
      <div className="menu-search">

        <input
          type="text"
          placeholder="Search item..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      {/* Menu Table */}
      <div className="menu-table-container">

        <table className="menu-table">

          <thead>
            <tr>
              <th>Item</th>
              <th>Category</th>
              <th>Price</th>
              <th>Availability</th>
            </tr>
          </thead>

          <tbody>

            {filteredItems.map(item => (

              <tr key={item.id}>

                <td>{item.name}</td>

                <td>{item.category}</td>

                <td>₹{item.price}</td>

                <td>

                  <label className="switch">

                    <input
                      type="checkbox"
                      checked={item.isAvailable}
                      onChange={() =>
                        toggleAvailability(item.id, item.isAvailable)
                      }
                    />

                    <span className="slider"></span>

                  </label>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
};

export default MenuManagement;