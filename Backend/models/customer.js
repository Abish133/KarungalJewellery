'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Customer extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define associations
      this.hasMany(models.Sale, { foreignKey: 'customer_id' });
      this.hasMany(models.ExchangeProduct, { foreignKey: 'customer_id' });
      this.hasMany(models.Estimate, { foreignKey: 'customer_id' });
      this.hasMany(models.CreditLedger, { foreignKey: 'customer_id' });
      
      // Self-referential for created_by/updated_by
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
    }
  }
  Customer.init({
    customer_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    pan_number: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    aadhaar_last4: {
      type: DataTypes.STRING(4),
      allowNull: true
    },
    gstin: {
      type: DataTypes.STRING(15),
      allowNull: true
    },
    state: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    date_of_birth: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    anniversary_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    loyalty_points: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'employee_masters',
        key: 'employee_id'
      }
    },
    updated_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'employee_masters',
        key: 'employee_id'
      }
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Customer',
    tableName: 'customers',
    createdAt: 'created_at',
    updatedAt: 'updated_at', 
    timestamps: true,
    deletedAt: 'deleted_at',
    paranoid: true
  });
  return Customer;
};