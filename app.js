import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import router from "./app/routes/index.js";

const app = express();

app.use(cors());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Database connected..."))
    .catch((err) => console.log(err));

app.use(express.json());

app.use("/api", router);

export default app;
