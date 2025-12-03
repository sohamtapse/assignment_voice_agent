import { useState, useRef, useEffect } from "react";

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

export default function VoiceCaller() {
  const [subtitle, setSubtitle] = useState("");
  const [agentSubtitle, setAgentSubtitle] = useState("");
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const restartTimeoutRef = useRef(null);

  const getUserId = () => {
    try {
      let id = localStorage.getItem("vv_userId");
      if (!id) {
        id = Date.now().toString(36) + Math.random().toString(36).slice(2);
        localStorage.setItem("vv_userId", id);
      }
      return id;
    } catch (e) {
      return "anonymous";
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }
    };
  }, []);

  const speak = (text) => {
    const msg = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(msg);
  };

  const restartListening = () => {
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
    }
    restartTimeoutRef.current = setTimeout(() => {
      // Create a fresh recognition instance
      recognitionRef.current = null;
      startConversation();
    }, 5000);
  };

  const startConversation = () => {
    if (!SpeechRecognition) {
      alert("SpeechRecognition is not supported in this browser.");
      return;
    }

    // Always create a fresh recognition instance for continuous conversation
    const r = new SpeechRecognition();
    r.lang = "en-US";
    r.interimResults = true;

    r.onstart = () => {
      console.log("Recognition started");
      setListening(true);
    };

    r.onresult = async (e) => {
      const text = Array.from(e.results)
        .map((result) => result[0].transcript)
        .join(" ");
      setSubtitle(text);
      console.log("User said:", text);

      const last = e.results[e.results.length - 1];
      if (last.isFinal) {
        console.log("Final transcript:", last[0].transcript);
        try {
          const res = await fetch("http://localhost:5000/agent", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              message: last[0].transcript,
              userId: getUserId(),
            }),
          });
          const data = await res.json();
          console.log("Backend response:", data);
          if (data?.reply) {
            setAgentSubtitle(data.reply);
            speak(data.reply);
            restartListening();
          }
        } catch (err) {
          console.error("Fetch error:", err);
        }
      }
    };

    r.onerror = (e) => {
      console.error("Recognition error:", e.error);
    };

    r.onend = () => {
      console.log("Recognition ended");
      setListening(false);
    };

    recognitionRef.current = r;

    try {
      r.start();
    } catch (e) {
      console.warn("Start error:", e);
    }
  };

  const stopConversation = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setListening(false);
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <button
          className="btn"
          onClick={() => {
            speak("Starting your booking call...");
            startConversation();
          }}
          disabled={listening}
        >
          {listening ? "Listening…" : "Start Booking Call"}
        </button>
        <button
          className="btn secondary"
          onClick={stopConversation}
          disabled={!listening}
        >
          Stop
        </button>
      </div>

      <h3 style={{ margin: "10px 0 6px" }}>User:</h3>
      <div className="subtitle">
        {subtitle || (
          <span style={{ color: "var(--muted)" }}>No speech yet</span>
        )}
      </div>

      <h3 style={{ margin: "10px 0 6px" }}>Agent:</h3>
      <div className="subtitle">
        {agentSubtitle || (
          <span style={{ color: "var(--muted)" }}>No agent speech yet</span>
        )}
      </div>
    </div>
  );
}
