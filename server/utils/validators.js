const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidEmail = (email) => {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
};

const isValidPassword = (password) => {
  return typeof password === 'string' && password.length >= 6;
};

const isValidUrl = (value) => {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const isNonNegativeNumber = (value) => {
  return typeof value === 'number' && !Number.isNaN(value) && Number.isFinite(value) && value >= 0;
};

module.exports = {
  isValidEmail,
  isValidPassword,
  isValidUrl,
  isNonNegativeNumber,
};
