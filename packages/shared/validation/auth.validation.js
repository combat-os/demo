// Shared validation rules (can be used in both FE and BE)
const AUTH_VALIDATION = {
  NRP_MIN_LENGTH: 3,
  NRP_MAX_LENGTH: 20,
  PASSWORD_MIN_LENGTH: 6,
  PASSWORD_MAX_LENGTH: 128,
};

const validateLoginForm = (nrp, password) => {
  const errors = {};
  if (!nrp || nrp.trim().length < AUTH_VALIDATION.NRP_MIN_LENGTH) {
    errors.nrp = 'NRP tidak boleh kosong';
  }
  if (!password || password.length < AUTH_VALIDATION.PASSWORD_MIN_LENGTH) {
    errors.password = `Password minimal ${AUTH_VALIDATION.PASSWORD_MIN_LENGTH} karakter`;
  }
  return { isValid: Object.keys(errors).length === 0, errors };
};

module.exports = { AUTH_VALIDATION, validateLoginForm };
