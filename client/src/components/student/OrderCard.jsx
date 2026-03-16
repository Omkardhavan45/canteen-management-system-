import { useState } from "react";
import { createPortal } from "react-dom";
import { getEmoji, formatDate, STATUS_META } from "../../utils/studentHelpers";
import Spinner from "../shared/Spinner";

const OrderCard = ({ order, onPay, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const [paying, setPaying]     = useState(false);
  const meta = STATUS_META[order.status] || STATUS_META.pending;

  const handlePay = async (e) => {
    e.stopPropagation();
    setPaying(true);
    try {
      setExpanded(false);
      await onPay(order.id);
    } finally {
      setPaying(false);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    try {
      setExpanded(false);
      await onDelete(order.id);
    } catch {}
  };

  return (
    <div className="order-card">

      {/* ── Card row ── */}
      <div className="order-card-header">
        <p className="order-id">
          Order <span>#{String(order.id).padStart(4, "0")}</span>
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span className="order-time">{formatDate(order.created_at)}</span>
          <span className={`status-pill ${order.status}`}>
            <span className="status-dot" /> {meta.label}
          </span>
        </div>
      </div>

      <div className="order-footer">
        <span className="order-amount">₹{order.total_amount ?? "—"}</span>
        <button
          className="view-btn"
          onClick={() => setExpanded(true)}
          style={{
            backgroundColor: "#d12608ea", color: "white",
            padding: "10px 20px", border: "none",
            borderRadius: "5px", cursor: "pointer",
          }}
        >
          View details
        </button>
      </div>

      {/* ── Modal rendered via Portal so position:fixed is always relative to viewport ── */}
      {expanded && createPortal(
        <>
          {/* Backdrop */}
          <div
            onClick={() => setExpanded(false)}
            style={{
              position: "fixed", inset: 0,
              background: "rgba(0,0,0,0.4)",
              zIndex: 999,
            }}
          />

          {/* Modal box */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              top: "50%", left: "50%",
              transform: "translate(-50%, -50%)",
              background: "#fff",
              borderRadius: "12px",
              padding: "24px",
              width: "90%", maxWidth: "400px",
              zIndex: 1000,
              boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
            }}
          >
            {/* Header */}
            <h3 style={{ margin: "0 0 4px 0", fontSize: "16px", fontWeight: 700 }}>
              Order #{String(order.id).padStart(4, "0")}
            </h3>
            <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "var(--gray-400)" }}>
              {formatDate(order.created_at)}
            </p>
            <span className={`status-pill ${order.status}`}>
              <span className="status-dot" /> {meta.label}
            </span>

            {/* Items */}
            <div style={{ marginTop: "16px" }}>
              {order.items?.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex", justifyContent: "space-between",
                    padding: "6px 0", fontSize: "13px", color: "var(--gray-700)",
                    borderBottom: "1px solid var(--gray-100)",
                  }}
                >
                  <span>{getEmoji(item.menu_item_id ?? idx)} {item.name} × {item.quantity}</span>
                  <span style={{ fontWeight: 600 }}>₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Total */}
            <div style={{
              marginTop: "12px", paddingTop: "12px",
              display: "flex", justifyContent: "space-between",
              fontWeight: 700, fontSize: "15px",
              borderTop: "1px solid var(--gray-100)",
            }}>
              <span>Total</span>
              <span>₹{order.total_amount ?? "—"}</span>
            </div>

            {/* Buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "16px" }}>
              {order.status === "pending" && (
                <div style={{ display: "flex", gap: "10px", width: "100%" }}>
                  <button className="pay-btn" onClick={handlePay} disabled={paying}>
                    {paying ? <><Spinner /> Processing…</> : "💳 Pay Now"}
                  </button>
                  <button className="drop-btn" onClick={handleDelete} disabled={paying}>
                    🗑 Drop Order
                  </button>
                </div>
              )}
              <button
                onClick={() => setExpanded(false)}
                style={{
                  width: "100%", padding: "10px", borderRadius: "8px",
                  background: "#000", color: "#fff",
                  border: "none", cursor: "pointer",
                  fontSize: "14px", fontWeight: 600,
                }}
              >
                Close
              </button>
            </div>

          </div>
        </>,
        document.body   // ← renders outside the card's DOM tree entirely
      )}

    </div>
  );
};

export default OrderCard;