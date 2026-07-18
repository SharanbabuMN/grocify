import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

/**
 * Generates an access token.
 * @param {Object} payload 
 * @returns {string} token
 */
export const generateAccessToken = (payload) => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
};

/**
 * Generates a refresh token.
 * @param {Object} payload 
 * @returns {string} token
 */
export const generateRefreshToken = (payload) => {
  return jwt.sign(payload, config.jwtRefreshSecret, {
    expiresIn: config.jwtRefreshExpiresIn,
  });
};

/**
 * Verifies an access token.
 * @param {string} token 
 * @returns {Object} decoded payload
 */
export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, config.jwtSecret);
  } catch (error) {
    return null;
  }
};

/**
 * Verifies a refresh token.
 * @param {string} token 
 * @returns {Object} decoded payload
 */
export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, config.jwtRefreshSecret);
  } catch (error) {
    return null;
  }
};
