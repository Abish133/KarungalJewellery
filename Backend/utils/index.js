const {
  categoryAttributes,
  subcategoryAttributes,
  authAttributes,
  roleMasterAttributes,
  storeAttributes,
  productAttributes,
  customerAttributes
} = require("./Attributes");

const { FindDuplicate, FindDuplicateforUser } = require("./checkDuplicate");
const { generateAccessToken, generateRefreshToken } = require("./jwt");
const responseHandler = require("./responseHandler");
const Logger = require("./logger");
const { upload } = require("./ImageUpload");

module.exports = {
  // Auth related exports
  generateAccessToken,
  generateRefreshToken,
  
  // Attributes
  customerAttributes,
  categoryAttributes,
  subcategoryAttributes,
  authAttributes,
  roleMasterAttributes,
  storeAttributes,
  productAttributes,
  
  // Utility functions
  FindDuplicate,
  FindDuplicateforUser,
  responseHandler,
  Logger,
  upload
};
