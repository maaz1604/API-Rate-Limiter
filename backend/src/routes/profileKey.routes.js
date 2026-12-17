import express from "express";
import { authenticateToken } from "../middleware/auth.js";
import { User } from "../models/user.model.js";
import { hashKey, issueKey, revealKey } from "../utils/apiKeys.js";

const router = express.Router();
router.use(authenticateToken, (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

router.get("/", async (req, res) => {
    const user = await User.findById(req.auth.userId).select("apiKey +encryptedKey");
    if (!user) return res.sendStatus(404);
    if (!user.encryptedKey) return res.json({ hasKey: Boolean(user.apiKey) });
    res.json({ apiKey: revealKey(user) });
});

// Only accounts without an encrypted copy can claim or replace a legacy key.
router.post("/", async (req, res) => {
    const user = await User.findById(req.auth.userId).select("apiKey +encryptedKey");
    if (!user) return res.sendStatus(404);
    const { action, key } = req.body ?? {};
    if (user.encryptedKey) return res.status(409).json({ message: "Use Show key to access your key." });
    if (action === "save") {
        if (typeof key !== "string" || !key || hashKey(key) !== user.apiKey) {
            return res.status(400).json({ message: "This key does not match your account." });
        }
    } else if (action !== (user.apiKey ? "replace" : "create")) {
        return res.status(400).json({ message: "Choose a valid key action." });
    }

    const { raw, fields } = issueKey(action === "save" ? key : undefined);
    // Keep the original usage bucket even when a lost key is replaced.
    if (user.apiKey) fields.usageKey = user.apiKey;
    const result = await User.updateOne(
        { _id: user._id, apiKey: user.apiKey ?? null, encryptedKey: null },
        { $set: fields }
    );
    if (!result.matchedCount) return res.status(409).json({ message: "Key changed. Try Show key again." });
    res.json({ apiKey: raw });
});

export default router;
