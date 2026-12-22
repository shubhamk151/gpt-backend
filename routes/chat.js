import express from "express";
const router = express.Router();
import { randomUUID } from "node:crypto";
import Thread from "../models/Thread.js";
import getOpenAIAPIResponse from "../utils/openai.js";
import { auth } from "../middleware/auth.js";

router.get("/thread/:threadId", auth, async (req, res) => {
  try {
    const thread = await Thread.findOne({
      threadId: req.params.threadId,
      userId: req.user.id,
    });
    if (!thread) {
      return res.status(404).json({ error: "Thread not found" });
    }
    res.json(thread.messages);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "failed to retrieve thread" });
  }
});

router.delete("/thread/:threadId", auth, async (req, res) => {
  try {
    const deletedThread = await Thread.findOneAndDelete({
      threadId: req.params.threadId,
      userId: req.user.id,
    });
    if (!deletedThread) {
      return res.status(404).json({ error: "Thread not found" });
    }
    res.status(200).json({ message: "Thread deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "failed to delete thread" });
  }
});

router.post("/chat", auth, async (req, res) => {
  let { threadId } = req.body;
  const { message } = req.body;

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "missing required fields" });
  }

  threadId = typeof threadId === "string" && threadId.trim()
    ? threadId.trim()
    : randomUUID();

  try {
    let thread = await Thread.findOne({ threadId, userId: req.user.id });

    if (!thread) {
      thread = new Thread({
        threadId,
        title: message,
        userId: req.user.id,
        messages: [{ role: "user", content: message }],
      });
    } else {
      thread.messages.push({ role: "user", content: message });
    }

    const assistantReply = await getOpenAIAPIResponse(message);

    thread.messages.push({ role: "assistant", content: assistantReply });
    thread.updatedAt = new Date();

    await thread.save();
    res.json({ reply: assistantReply, threadId });
  } catch (err) {
    console.error("Error in /chat route:", err.message);
    res.status(500).json({ error: err.message || "something went wrong" });
  }
});

//get all threads
router.get("/thread", auth, async (req, res) => {
  try {
    const threads = await Thread.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(threads);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "failed to retrieve threads" });
  }
});

router.get("/mi", async (req, res) => {
  try {
    const result = await getOpenAIAPIResponse("hello");
    console.log(result);
    res.json({ result });
  } catch (error) {
    res.status(500).json({ error: "Failed to get AI response" });
  }
});

export default router;
