export const CATEGORIES = ["All", "Breakfast", "Lunch", "Snacks", "Beverages"];

export const STATUS_META = {
  pending:   { label: "Pending",  icon: "🕐" },
  paid:      { label: "Paid",     icon: "💳" },
  completed: { label: "Picked up",icon: "🎉" },
   preparing: { label: "Preparing",  icon: "👨‍🍳" }, // ← added
  ready:     { label: "Ready!",     icon: "🔔" }, // ← added
  expired:   { label: "Expired",  icon: "⌛" },
};

const FOOD_EMOJI = ["🍛","🍜","🥙","🥪","🍟","☕","🥤","🍱","🧆","🥗"];
export const getEmoji = (id) => FOOD_EMOJI[id % FOOD_EMOJI.length];

export function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const isToday = d.toDateString() === new Date().toDateString();
  const time = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  return isToday
    ? `Today, ${time}`
    : `${d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${time}`;
}