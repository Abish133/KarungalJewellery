const jwt = require("jsonwebtoken");

const generateAccessToken = (user) => {
  const token = jwt.sign(
    { 
      id: user.id || user.employee_id,
      username: user.username,
      email: user.email,
      role_id: user.role_id,
      type: user.type
    }, 
    process.env.JWT_SECRET, 
    { expiresIn: process.env.JWT_EXPIRATION }
  );
  return token;
};
  
const generateRefreshToken = (user) => {
  return jwt.sign(
    { 
      id: user.id, 
      username: user.username,
      email: user.email,
      role_id: user.role_id,
      type: user.type
    }, 
    process.env.JWT_REFRESH_SECRET, 
    { expiresIn: process.env.JWT_REFRESH_EXPIRATION }
  );
};

module.exports = { generateAccessToken, generateRefreshToken };