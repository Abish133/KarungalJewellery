const { Op } = require('sequelize');

const FindDuplicate = async (Model, fields, data) => {
  // Dynamically construct the `Op.or` condition for the specified fields
  const fieldConditions = fields.map((field) => ({
    [field]: data[field],
  }));

  // Construct the condition object for the query
  const condition = {
    [Op.or]: fieldConditions, // Check if any of the fields match
    is_deleted: false // Only check non-deleted records
  };

  // If ID is provided in the data, exclude it from the duplicate check
  // Handle different ID field names based on model
  const idField = getPrimaryKeyField(Model);
  if (data[idField]) {
    condition[idField] = { [Op.ne]: data[idField] }; // Exclude the current record
  }

  // Query the database and return the count of matching records
  const result = await Model.findAndCountAll({ where: condition });
  return result.count; // Return the count of records found
};

const FindDuplicateforUser = async (Model, fields, data) => {
  // Construct conditions for email duplication check
  const fieldConditions = fields.map((field) => ({
    [field]: data.email
  }));

  // Construct the condition object for the query
  const condition = {
    [Op.or]: fieldConditions, // Check if any of the fields match
    is_deleted: false
  };

  // If ID is provided in the data, exclude it from the duplicate check
  const idField = getPrimaryKeyField(Model);
  if (data[idField]) {
    condition[idField] = { [Op.ne]: data[idField] }; // Exclude the current record
  }

  // Query the database and return the count of matching records
  const result = await Model.findAndCountAll({ where: condition });
  return result.count; // Return the count of records found
};

// Helper function to get the primary key field name based on model
function getPrimaryKeyField(Model) {
  // Default to id
  const defaultPrimaryKey = 'id';
  
  // Check if Model has primaryKeyAttribute defined
  if (Model.primaryKeyAttribute) {
    return Model.primaryKeyAttribute;
  }
  
  // Common primary key naming patterns in this project
  const modelName = Model.name.toLowerCase();
  if (modelName.includes('category')) {
    return 'category_id';
  } else if (modelName.includes('employee') || modelName === 'employeemaster') {
    return 'employee_id';
  } else if (modelName.includes('role')) {
    return 'role_id';
  } else if (modelName.includes('store')) {
    return 'store_id';
  }
  
  return defaultPrimaryKey;
}

module.exports = { FindDuplicate, FindDuplicateforUser };
