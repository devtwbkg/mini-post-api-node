const jsonWebToken = require('jsonwebtoken');
const randToken = require('rand-token');
const {
  SECRET_KEY,
  AUTH_TOKEN_EXPIRATION_TIME,
  RESET_PASSWORD_TOKEN_EXPIRATION_TIME,
} = require('../config/constants');

/**
 * @typedef {object} AuthTokensData
 * @property {integer} userId
 * @property {string} accessToken
 * @property {string} refreshToken
 */

const createAndSaveAuthTokens = async (user, req) => {
  const payload = {
    id: user.id,
    accountType: user.accountType,
  };
  const token = jsonWebToken.sign(payload, SECRET_KEY, {
    expiresIn: AUTH_TOKEN_EXPIRATION_TIME,
  });
  const refreshToken = randToken.uid(255);

  user.refreshToken = refreshToken;
  user.lastLoginAt = Date.now();
  user.lastGeoIP =
    req.headers['x-forwarded-for'] ||
    req.headers['x-real-ip'] ||
    req.connection.remoteAddress;
  await user.save();

  return { userId: user.id, accessToken: `${token}`, refreshToken };
};

const createAndSaveResetPasswordToken = async (user) => {
  const payload = {
    id: user.id,
  };
  const resetPasswordToken = jsonWebToken.sign(payload, SECRET_KEY, {
    expiresIn: RESET_PASSWORD_TOKEN_EXPIRATION_TIME,
  });
  user.resetPasswordToken = resetPasswordToken;
  await user.save();

  return resetPasswordToken;
};
/**
 * Extract userId from JWT token
 * @param {string} token - JWT token (without Bearer prefix)
 * @returns {number|null} userId or null if invalid
 */
const findUserIdFromJwtToken = (token) => {
  try {
    console.log('findUserIdFromJwtToken ', token);
    const payload = jsonWebToken.verify(token, SECRET_KEY);
    console.log('payload ', payload);
    return payload.id; // เพราะตอนสร้าง token คุณเก็บ id ไว้ใน payload
  } catch (error) {
    console.error('Invalid JWT:', error.message);
    return null;
  }
};

module.exports = {
  findUserIdFromJwtToken,
  createAndSaveAuthTokens,
  createAndSaveResetPasswordToken,
};
