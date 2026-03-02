'use strict';
// const { Model } = require('sequelize');
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class CreditLedger extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define associations with safety checks
      if (models.Store) {
        this.belongsTo(models.Store, { foreignKey: 'store_id' });
      }
     
      if (models.Customer) {
        this.belongsTo(models.Customer, {
          foreignKey: 'customer_id',
          constraints: false
        });
      }
     
      if (models.Vendor) {
        this.belongsTo(models.Vendor, {
          foreignKey: 'vendor_id',
          constraints: false
        });
      }
     
      // Polymorphic associations based on reference_type
      if (models.Sale) {
        this.belongsTo(models.Sale, {
          foreignKey: 'reference_id',
          constraints: false,
          as: 'Sale'
        });
      }
     
      if (models.Purchase) {
        console.log('Setting up CreditLedger → Purchase association');
        this.belongsTo(models.Purchase, {
          foreignKey: 'reference_id',
          constraints: false,
        });
      }
     
      if (models.Estimate) {
        console.log('Setting up CreditLedger → Estimate association');
        this.belongsTo(models.Estimate, {
          foreignKey: 'reference_id',
          constraints: false,
          as: 'Estimate'
        });
      }
      // Self-referential associations for payment records
      this.belongsTo(models.CreditLedger, {
        foreignKey: 'parent_credit_id',
        as: 'ParentCredit'
      });
      this.hasMany(models.CreditLedger, {
        foreignKey: 'parent_credit_id',
        as: 'PaymentRecords'
      });
     
     
      // Self-referential for created_by/updated_by
      if (models.EmployeeMaster) {
        this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
        this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
      }
      if (models.EmployeeMaster) {
        this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
        this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
      }
    }
  }
  CreditLedger.init({
    credit_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    store_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'stores',
        key: 'store_id'
      }
    },
    reference_type: {
      type: DataTypes.ENUM('Sale', 'Purchase','Estimate'),
      allowNull: false
    },
    reference_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'customers',
        key: 'customer_id'
      }
    },
    vendor_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'vendors',
        key: 'vendor_id'
      }
    },
    due_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    paid_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0
    },
    balance_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    payment_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    payment_mode: {
      type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
      allowNull: true
    },
    payment_reference: {
      type: DataTypes.STRING,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    parent_credit_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'credit_ledgers',
        key: 'credit_id'
      }
    },
    payment_mode: {
      type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
      allowNull: true
    },
    payment_reference: {
      type: DataTypes.STRING,
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    parent_credit_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'credit_ledgers',
        key: 'credit_id'
      }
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
    }
  }, {
    sequelize,
    modelName: 'CreditLedger',
    tableName: 'credit_ledgers',
    timestamps: false
  });
  return CreditLedger;
};
 