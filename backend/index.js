import cron from "node-cron";
import { connectMongo } from "./src/utils/connectMongo.js";
import "./src/env.js";
import { Usage } from "./src/models/usage.model.js";
import { execFile } from "node:child_process";



// Connect to MongoDB
connectMongo()
    .then(() => {
        console.log("MongoDB connected for scheduled tasks");
    })
    .catch((err) => {
        console.error("MongoDB connection failed:", err.message);
    });

// Reset usage at midnight daily
cron.schedule("0 0 * * *", async () => {
    try {
        console.log("Resetting usage...");
        await Usage.deleteMany({});
        console.log("Usage reset complete");
    } catch (error) {
        console.error("Failed to reset usage:", error.message);
    }
});

// Send usage report at 8 AM daily
cron.schedule("0 8 * * *", () => {
    console.log("Sending daily CSV report...");
    execFile(process.execPath, ["src/scripts/sendCsvReport.js"], { cwd: import.meta.dirname }, (error, stdout, stderr) => {
        if (error) {
            console.error(`Error sending CSV report: ${error.message}`);
            return;
        }
        if (stderr) {
            console.error(`stderr: ${stderr}`);
            return;
        }
        console.log(`Report sent:\n${stdout}`);
    });
});
