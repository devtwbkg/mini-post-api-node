const { findUserIdFromJwtToken } = require('../helpers/tokens');

const authenticateJwt = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing or invalid Authorization header' });
  }

  const token = authHeader.split(' ')[1];
  const userId = findUserIdFromJwtToken(token);

  if (!userId) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  req.userId = userId; // แนบ userId ไว้ใน req
  next();
};

module.exports = authenticateJwt;