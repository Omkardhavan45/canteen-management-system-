import StaffOrderCard from "./StaffOrderCard";
import axios from "../../api/axios";
import { useEffect, useState } from "react";

const OrderColumn = ({ title, status, refreshKey, onOrderUpdated }) => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get(`/orders/staff/order/?status=${status}`);
        setOrders(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchOrders();
  }, [status, refreshKey]);

  return (
    <div className="order-column">
      <h2>{title}</h2>
      {orders.map((order) => (
        <StaffOrderCard
          key={order.id}
          order={order}
          status={status}
          onOrderUpdated={onOrderUpdated}
        />
      ))}
    </div>
  );
};

export default OrderColumn;