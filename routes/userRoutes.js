import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { checkRole } from "../middleware/checkRole.js";

const router = express.Router();

// ЗАДАЧА1 
router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email уже зарегистрирован" });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hash });
    res.json({ message: "Регистрация успешна", user });
  } catch (err) {
    res.status(500).json({ message: "Ошибка сервера" });
  }
});

// ЛОГИН
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "Пользователь не найден" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: "Неверный пароль" });

  const token = jwt.sign({ id: user._id }, "secret", { expiresIn: "1h" });
  res.json({ token });
});

// ЗАДАЧА2
router.post("/change-password", authMiddleware, async (req, res) => {
  const { newPassword } = req.body;
  const hash = await bcrypt.hash(newPassword, 10);
  req.user.password = hash;
  req.user.mustChangePassword = false;
  await req.user.save();
  res.json({ message: "Пароль успешно изменён" });
});

//ЗАДАЧА3
router.post("/delete-account", authMiddleware, async (req, res) => {
  const { password } = req.body;
  const isMatch = await bcrypt.compare(password, req.user.password);
  if (!isMatch) return res.status(400).json({ message: "Неверный пароль" });

  await req.user.deleteOne();
  res.json({ message: "Аккаунт удалён" });
});

//ЗАДАЧА4
router.get("/admin", authMiddleware, checkRole("admin"), (req, res) => {
  res.json({ message: "Добро пожаловать, администратор!" });
});

//ЗДАЧА5
router.post("/change-email", authMiddleware, async (req, res) => {
  const { newEmail, password } = req.body;

  const isMatch = await bcrypt.compare(password, req.user.password);
  if (!isMatch) return res.status(400).json({ message: "Неверный пароль" });

  const existing = await User.findOne({ email: newEmail });
  if (existing) return res.status(400).json({ message: "Email уже используется" });

  req.user.email = newEmail;
  await req.user.save();
  res.json({ message: "Email успешно изменён" });
});

export default router;
