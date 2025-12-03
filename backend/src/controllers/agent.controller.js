import { processMessage } from "../services/conversation.service.js";

export const handleAgent = async (req, res) => {
  try {
    const { message, userId } = req.body;

    if (!message || !userId) {
      return res.status(400).json({
        error: "message and userId are required",
      });
    }

    const reply = await processMessage(userId, message);
    res.json({ reply, success: true });
  } catch (error) {
    console.error("Agent error:", error);
    res.status(500).json({
      error: error.message || "Internal server error",
      success: false,
    });
  }
};
