import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

/**
 * Hash a password.
 * @param {string} password 
 * @returns {Promise<string>} hash
 */
export const hashPassword = async (password) => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

/**
 * Compare a plain password with a hash.
 * @param {string} plainPassword 
 * @param {string} hash 
 * @returns {Promise<boolean>} isMatch
 */
export const comparePassword = async (plainPassword, hash) => {
  return bcrypt.compare(plainPassword, hash);
};

/**
 * Validates password strength according to policy.
 * Minimum 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char.
 * @param {string} password 
 * @returns {boolean}
 */
export const isStrongPassword = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasNonalphas = /\W/.test(password);

  return (
    password.length >= minLength &&
    hasUpperCase &&
    hasLowerCase &&
    hasNumbers &&
    hasNonalphas
  );
};
