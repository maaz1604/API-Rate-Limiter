import express from "express";
import mongoose from "mongoose";
import { Subscription } from "../models/subscription.model.js";
import { User } from "../models/user.model.js";
import { authenticateToken } from "../middleware/auth.js";
import { PLAN_LIMITS } from "../plans.js";

const router = express.Router();

router.post("/subscriptions", authenticateToken, async (req, res) => {
    const { userId = req.auth.userId, plan } = req.body ?? {};
    if (req.auth.role !== "admin" && userId !== req.auth.userId) {
        return res.status(403).json({ message: "You can only change your own plan." });
    }
    if (!mongoose.isObjectIdOrHexString(userId) || typeof plan !== "string" || !Object.hasOwn(PLAN_LIMITS, plan)) {
        return res.status(400).json({ message: "Choose a valid user and plan." });
    }

    try {
        // Write the user and subscription history together. Concurrent changes
        // to the same account will retry against its latest committed plan.
        const result = await mongoose.connection.transaction(async session => {
            const user = await User.findById(userId, "plan", { session });
            if (!user) return null;
            if (user.plan === plan) return { changed: false };

            user.plan = plan;
            await user.save({ session });
            await Subscription.updateMany(
                { userId, status: "active" },
                { $set: { status: "cancelled" } },
                { session }
            );
            const subscription = new Subscription({ userId, plan });
            await subscription.save({ session });
            return { changed: true, subscription };
        });
        if (!result) return res.status(404).json({ message: "User not found." });
        res.status(result.changed ? 201 : 200).json({
            success: true, plan, limit: PLAN_LIMITS[plan], ...result
        });
    } catch (error) {
        console.error("Plan change failed", error.name, error.code);
        res.status(500).json({ message: "Unable to update the plan." });
    }
});

export default router;
