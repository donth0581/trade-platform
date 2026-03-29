const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  // Get token from header
  const authHeader = req.header("Authorization");

  if (!authHeader) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Token format invalid" });
    }

    const decoded = jwt.verify(token, "supersecretkey");
    req.user = decoded; // Contains id and role
    next();
  } catch (error) {
    res.status(401).json({ message: "Token is not valid" });
  }
};
