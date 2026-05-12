import jwt from "jsonwebtoken";

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  console.log("AUTH HEADER:", authHeader);

  if (!authHeader) {
    return res.status(401).json({ message: "Unauthorized, no token provided" });
  }

  try {
    // ✅ Extract token properly
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    const decode = jwt.verify(token, process.env.JWT_SECRET);

    req.userId = decode.userId;

    console.log("USER ID:", req.userId);

    next();
  } catch (error) {
    console.error("JWT ERROR:", error.message);
    return res.status(401).json({ message: "Unauthorized" });
  }
};

export default protect;
