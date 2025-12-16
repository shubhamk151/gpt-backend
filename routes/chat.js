import express from "express";
const router = express.Router();
import Thread from "../models/Thread.js";
import getOpenAIAPIResponse from "../utils/openai.js";
import { auth } from "../middleware/auth.js";

router.get("/thread/:threadId", auth, async (req, res) => {
  try {
    const thread = await Thread.findOne({ threadId: req.params.threadId });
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

// router.post("/chat", async (req, res) => {
//   const { threadId, message } = req.body;

//   if (!threadId || !message) {
//     res.status(400).json({ error: "missing required fields" });
//   }

//   try {
//     let thread = await Thread.findOne({ threadId });

//     if (!thread) {
//       //create a new thread in Db
//       thread = new Thread({
//         threadId,
//         title: message,
//         messages: [{ role: "user", content: message }],
//       });
//     } else {
//       thread.messages.push({ role: "user", content: message });
//     }

//     const assistantReply = await getOpenAIAPIResponse(message);

//     thread.messages.push({ role: "assistant", content: assistantReply });
//     thread.updatedAt = new Date();

//     await thread.save();
//     res.json({ reply: assistantReply });
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ error: "something went wrong" });
//   }
// });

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

//add new thread
router.post("/chat", auth, async (req, res) => {
  const { threadId, message } = req.body;

  if (!threadId || !message) {
    return res.status(400).json({ error: "missing required fields" });
  }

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

    console.log("Fetching AI response for message:", message);
    const assistantReply = await getOpenAIAPIResponse(message);

    thread.messages.push({ role: "assistant", content: assistantReply });
    thread.updatedAt = new Date();

    await thread.save();
    res.json({ reply: assistantReply });
  } catch (err) {
    console.error("Error in /chat route:", err.message);
    res.status(500).json({ error: err.message || "something went wrong" });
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
