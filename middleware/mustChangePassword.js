export const mustChangePassword = (req, res, next) => {
  if (req.user.mustChangePassword) {
    return res.status(403).json({ message: "Необходимо сменить пароль" });
  }
  next();
};
