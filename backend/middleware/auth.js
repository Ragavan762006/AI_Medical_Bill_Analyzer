const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1];
  
  if (!token) {
    return next(); // Continue without user if no token (keeps it flexible for now)
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "medico_secret_key");
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Token is not valid" });
  }
};

module.exports = auth;
