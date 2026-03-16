
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { findUserByEmail, createUser } = require("../models/userModel");

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await findUserByEmail(email);
  if (existingUser)
    return res.status(400).json({ message: "User exists" });

  const hashed = await bcrypt.hash(password, 10);

  await createUser(name, email, hashed, role || "student");

  res.json({ message: "Registered successfully" });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await findUserByEmail(email);
  if (!user)
    return res.status(400).json({ message: "Invalid credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match)
    return res.status(400).json({ message: "Invalid credentials" });

  const token = jwt.sign(
    { id: user.id, name:user.name, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: false,
    maxAge: 7 * 24 * 60 * 60 * 1000 
  });
  res.json({ id: user.id, name: user.name, role: user.role });
};


exports.logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "strict",
    secure: false,
    // maxAge: 7 * 24 * 60 * 60 * 1000 
  });
  res.json({ message: "Logged out successfully" });
};


 exports.getMe = (req, res) => {
  res.json(req.user);
};
