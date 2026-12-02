import jwt from "jsonwebtoken";

function unauthorized(res) {
  return res.status(401).json({
    error: { message: "Unauthorized" }
  });
}

export function auth(req, res, next) {
  const authorization = req.headers.authorization;

  if (typeof authorization !== "string" || !authorization.startsWith("Bearer ")) {
    return unauthorized(res);
  }

  const token = authorization.slice("Bearer ".length).trim();
  if (!token) {
    return unauthorized(res);
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (!payload?.sub) {
      return unauthorized(res);
    }

    req.user = { id: String(payload.sub) };
    next();
  } catch (_err) {
    return unauthorized(res);
  }
}
