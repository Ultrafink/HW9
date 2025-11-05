import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Нет токена" });

    const decoded = jwt.verify(token, "secret");
    req.user = await User.findById(decoded.id);
    if (!req.user) return res.status(404).json({ message: "Пользователь не найден" });

    next();
  } catch (err) {
    res.status(401).json({ message: "Ошибка авторизации" });
  }
};
