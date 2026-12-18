'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class ExchangeProduct extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define associations
      this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
      this.belongsTo(models.Estimate, { foreignKey: 'estimate_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
      this.belongsTo(models.Category, { foreignKey: 'category_id' });
      this.belongsTo(models.Subcategory, { foreignKey: 'subcategory_id' });
      
      // Self-referential for created_by/updated_by
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
    }
  }
  ExchangeProduct.init({
    exchange_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    sale_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'sales',
        key: 'sale_id'
      }
    },
    estimate_id: {
      type: DataTypes.INTEGER,
      allowNull: true, // ✅ make it nullable
      references: {
        model: 'estimates',
        key: 'estimate_id'
      }
    },
    
    store_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'stores',
        key: 'store_id'
      }
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'customers',
        key: 'customer_id'
      }
    },
    exchange_product_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'categories',
        key: 'category_id'
      }
    },
    subcategory_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'subcategories',
        key: 'subcategory_id'
      }
    },
    weight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    value: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    purity_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true
    },
    // where the old gold came from; buy-backs are added here when they go for melting
    source: {
      type: DataTypes.ENUM('Exchange', 'Buy-back', 'Purchase'),
      allowNull: false,
      defaultValue: 'Exchange'
    },
    melt_batch_id: {
      type: DataTypes.INTEGER,
      allowNull: true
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
    modelName: 'ExchangeProduct',
    tableName: 'exchange_products',
    timestamps: false
  });
  return ExchangeProduct;
};