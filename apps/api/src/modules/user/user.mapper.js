const mapUser = (user) => {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
};

const mapUsers = (users) => users.map(mapUser);

module.exports = { mapUser, mapUsers };
