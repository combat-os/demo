const mapUserToAuthResponse = (user, accessToken, refreshToken) => ({
  accessToken,
  refreshToken,
  user: {
    id: user.id,
    nrp: user.nrp,
    nama: user.nama,
    email: user.email,
    role: user.role,
  },
});

module.exports = { mapUserToAuthResponse };
