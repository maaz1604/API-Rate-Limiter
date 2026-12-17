import express from "express";
import cors from "cors";
import { connectMongo } from "./src/utils/connectMongo.js";
import "./src/env.js";
import apiRoutes from "./src/routes/api.routes.js";
import authRoutes from "./src/routes/auth.routes.js";
import userRoutes from "./src/routes/user.routes.js";
import adminRoutes from "./src/routes/admin.routes.js";
import subscriptionRoutes from "./src/routes/subscription.routes.js";


const app = express();
app.use(express.json());
app.use(cors());
app.use("/api", apiRoutes);
app.use("/api", authRoutes);
app.use("/api", userRoutes);
app.use("/api", adminRoutes);
app.use("/api", subscriptionRoutes);

const PORT = process.env.PORT || 3000;

connectMongo()
    .then(() => {
        console.log("MongoDB connected");
        app.listen(PORT, () => console.log(`Server at http://localhost:${PORT}`));
    })
    .catch(err => console.error("DB Error", err));