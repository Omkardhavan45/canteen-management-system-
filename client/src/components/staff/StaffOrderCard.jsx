import axios from "../../api/axios";

const nextStatus = {
  paid: "preparing",
  preparing: "ready",
  ready: "completed",
};

const StaffOrderCard = ({ order, status, onOrderUpdated }) => {

  const handleNext = async () => {
    try {
      await axios.patch(`/orders/staff/order/${order.id}/status`, {
        status: nextStatus[status],
      });
      onOrderUpdated();
    } catch (err) {
      console.error("Failed to update order status", err);
    }
  };

  return (
    <div className="order-card">
      <h3>Order #{order.id}</h3>
      <ul>
        {(order.items || []).map((item) => (
          <li key={item.id}>
            {item.name} × {item.quantity}
          </li>
        ))}
      </ul>

      {status === "paid" && (
        <button className="action-btn preparing-btn" onClick={handleNext}>
          Start Preparing
        </button>
      )}
      {status === "preparing" && (
        <button className="action-btn ready-btn" onClick={handleNext}>
          Mark Ready
        </button>
      )}
      {status === "ready" && (
        <button className="action-btn complete-btn" onClick={handleNext}>
          Complete
        </button>
      )}
    </div>
  );
};

export default StaffOrderCard;