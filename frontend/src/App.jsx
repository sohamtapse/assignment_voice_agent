import React from "react";
import VoiceCaller from "./components/VoiceCaller";
import BookingList from "./components/BookingList";

const App = () => {
  return (
    <div className="app-root">
      <header className="app-header">
        <div>
          <h1>Vaiu Voice Restaurant Booking</h1>
          <div className="tagline">Friendly voice-first booking assistant</div>
        </div>
      </header>

      <main className="app-container">
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Voice Caller</h2>
          <div className="voice-controls">
            <VoiceCaller />
          </div>
        </section>

        <aside className="card">
          <h2 style={{ marginTop: 0 }}>Bookings</h2>
          <BookingList />
        </aside>
      </main>

      <footer className="app-footer">
        Built with speech APIs — responsive layout and media queries
      </footer>
    </div>
  );
};

export default App;
