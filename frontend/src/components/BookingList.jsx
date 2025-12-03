import { useState } from "react";

export default function BookingList() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/bookings");
      const data = await res.json();
      setBookings(data || []);
    } catch (e) {
      console.error("fetch bookings", e);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <button className="btn" onClick={fetchBookings} disabled={loading}>
          {loading ? "Loading…" : "View All Bookings"}
        </button>
        <button className="btn secondary" onClick={() => setBookings([])}>
          Clear
        </button>
      </div>

      {bookings.length === 0 && !loading ? (
        <div className="subtitle">No bookings available.</div>
      ) : (
        <ul className="list">
          {bookings.map((b) => (
            <li className="booking-item" key={b._id || JSON.stringify(b)}>
              <div>
                <div style={{ fontWeight: 600 }}>{b.customerName}</div>
                <div className="booking-meta">
                  {b.seatingPreference} • {b.bookingDate} @ {b.bookingTime}
                </div>
              </div>
              <div style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                {b.partySize || "—"}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
