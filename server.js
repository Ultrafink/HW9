import express from "express";
import mongoose from "mongoose";
import userRoutes from "./routes/userRoutes.js";

const app = express();
app.use(express.json());
app.use("/api", userRoutes);

mongoose
  .connect("mongodb://127.0.0.1:27017/hw9")
  .then(() => {
    app.listen(3000, () => console.log("Сервер запущен на порту 3000"));
  })
  .catch(console.error);
