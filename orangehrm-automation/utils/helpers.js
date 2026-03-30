/**
 * Generate a unique ID based on timestamp
 * @returns {string}
 */
function generateUniqueId() {
  return Date.now().toString(36).slice(-5);
}

/**
 * Generate a unique username with prefix
 * @param {string} prefix
 * @returns {string}
 */
function generateUniqueUsername(prefix = 'AutoUsr') {
  return `${prefix}${generateUniqueId()}`;
}

/**
 * Wait for a specified duration
 * @param {number} ms
 * @returns {Promise<void>}
 */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = {
  generateUniqueId,
  generateUniqueUsername,
  delay,
};
