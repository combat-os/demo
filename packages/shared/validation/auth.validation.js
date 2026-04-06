// Shared validation rules (can be used in both FE and BE)
const AUTH_VALIDATION = {
  NRP_MIN_LENGTH: 8,
  NRP_MAX_LENGTH: 15,
  NRP_PATTERN: /^\d{8,15}$/,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,
};

const validateLoginForm = (nrp, password) => {
  const errors = {};
  if (!nrp || !AUTH_VALIDATION.NRP_PATTERN.test(nrp.trim())) {
    errors.nrp = `NRP harus berupa ${AUTH_VALIDATION.NRP_MIN_LENGTH}-${AUTH_VALIDATION.NRP_MAX_LENGTH} digit angka berturutan (tanpa spasi atau karakter lain)`;
  }
  if (!password || password.length < AUTH_VALIDATION.PASSWORD_MIN_LENGTH) {
    errors.password = `Password minimal ${AUTH_VALIDATION.PASSWORD_MIN_LENGTH} karakter`;
  }
  return { isValid: Object.keys(errors).length === 0, errors };
};

module.exports = { AUTH_VALIDATION, validateLoginForm };
