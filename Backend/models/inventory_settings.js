'use strict';
const { Model } = require('sequelize');
 
module.exports = (sequelize, DataTypes) => {
  class InventorySettings extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define associations
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
    }
  }
 
  InventorySettings.init({
    inventory_setting_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    inventory_stock_type: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '0 for old inventory, 1 for new inventory',
    //   defaultValue: 0
    },
    store_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'stores',
        key: 'store_id'
      },
      unique: true // Added unique constraint here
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
    is_notify: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
     is_login: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'InventorySettings',
    tableName: 'inventory_settings',
    timestamps: false,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true,
    indexes: [
      // Adding index to reinforce the unique constraint
      {
        unique: true,
        fields: ['store_id'],
        where: {
          is_deleted: false // Only apply uniqueness for non-deleted records
        }
      }
    ]
  });
 
  return InventorySettings;
};