// 'use strict';
// const {
//   Model
// } = require('sequelize');
// module.exports = (sequelize, DataTypes) => {
//   class PurchaseItem extends Model {
//     /**
//      * Helper method for defining associations.
//      * This method is not a part of Sequelize lifecycle.
//      * The `models/index` file will call this method automatically.
//      */
//     static associate(models) {
//       // define association here
//       PurchaseItem.belongsTo(models.Purchase, { foreignKey: 'purchase_id' });
//       PurchaseItem.belongsTo(models.Store, { foreignKey: 'store_id' });
//       PurchaseItem.belongsTo(models.Category, { foreignKey: 'category_id' });
//       PurchaseItem.belongsTo(models.Subcategory, { foreignKey: 'subcategory_id' });
//       PurchaseItem.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'Creator' });
//       PurchaseItem.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'Updater' });
//     }
//   }
//   PurchaseItem.init({
//     purchase_item_id: {
//       type: DataTypes.INTEGER,
//       primaryKey: true,
//       autoIncrement: true
//     },
//     purchase_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'purchases',
//         key: 'purchase_id'
//       }
//     },
//     store_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'stores',
//         key: 'store_id'
//       }
//     },
//     category_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'categories',
//         key: 'category_id'
//       }
//     },
//     subcategory_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'subcategories',
//         key: 'subcategory_id'
//       }
//     },
//     item_description: {
//       type: DataTypes.STRING(255),
//       allowNull: true
//     },
//     weight: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false
//     },
//     purity_percentage: {
//       type: DataTypes.DECIMAL(5, 2),
//       allowNull: false
//     },
//     fine_weight: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false
//     },
//     rate_per_gram: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false
//     },
//     making_charges: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false
//     },
//     stone_charges: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false,
//       defaultValue: 0
//     },
//     wastage_percentage: {
//       type: DataTypes.DECIMAL(5, 2),
//       allowNull: false,
//       defaultValue: 0
//     },
//     wastage_amount: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false,
//       defaultValue: 0
//     },
//     gst_percentage: {
//       type: DataTypes.DECIMAL(5, 2),
//       allowNull: false,
//       defaultValue: 0
//     },
//     gst_amount: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false,
//       defaultValue: 0
//     },
//     item_price: {
//       type: DataTypes.DECIMAL(15, 2),
//       allowNull: false
//     },
//     quantity: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       defaultValue: 1
//     },
//     hsn_code: {
//       type: DataTypes.STRING(10),
//       allowNull: true
//     },
//     created_at: {
//       type: DataTypes.DATE,
//       allowNull: false,
//       defaultValue: sequelize.literal('CURRENT_TIMESTAMP')
//     },
//     updated_at: {
//       type: DataTypes.DATE,
//       allowNull: false,
//       defaultValue: sequelize.literal('CURRENT_TIMESTAMP')
//     },
//     created_by: {
//       type: DataTypes.INTEGER,
//       allowNull: true,
//       references: {
//         model: 'employee_masters',
//         key: 'employee_id'
//       }
//     },
//     updated_by: {
//       type: DataTypes.INTEGER,
//       allowNull: true,
//       references: {
//         model: 'employee_masters',
//         key: 'employee_id'
//       }
//     },
//     deleted_at: {
//       type: DataTypes.DATE,
//       allowNull: true
//     }
//   }, {
//     sequelize,
//     modelName: 'purchase_item',
//     underscored: true,
//     tableName: 'purchase_items',
//     timestamps: true,
//     createdAt: 'created_at',
//     updatedAt: 'updated_at',
//     deletedAt: 'deleted_at',
//     paranoid: true
//   });
//   return PurchaseItem;
// };










'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class PurchaseItem extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      PurchaseItem.belongsTo(models.Purchase, { 
        foreignKey: 'purchase_id',
        as: 'Purchase' // Define the alias explicitly
      });
      PurchaseItem.belongsTo(models.Store, { foreignKey: 'store_id' });
      PurchaseItem.belongsTo(models.Category, { foreignKey: 'category_id' });
      PurchaseItem.belongsTo(models.Subcategory, { foreignKey: 'subcategory_id' });
      PurchaseItem.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'Creator' });
      PurchaseItem.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'Updater' });
    }
  }
  PurchaseItem.init({
    purchase_item_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    purchase_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'purchases',
        key: 'purchase_id'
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
    category_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'categories',
        key: 'category_id'
      }
    },
    subcategory_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      allowNull: true,
      references: {
        model: 'subcategories',
        key: 'subcategory_id'
      }
    },
    item_description: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    weight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    purity_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false
    },
    fine_weight: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    rate_per_gram: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    making_charges: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    stone_charges: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0
    },
    wastage_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0
    },
    wastage_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0
    },
    gst_percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0
    },
    gst_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0
    },
    item_price: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: false
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    hsn_code: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'When set, the purchased quantity is added to this product\'s stock'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: sequelize.literal('CURRENT_TIMESTAMP')
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: sequelize.literal('CURRENT_TIMESTAMP')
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
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true
   
    }
  }, {
    sequelize,
    modelName: 'purchase_item',
    underscored: true,
    tableName: 'purchase_items',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true
   
  });
  return PurchaseItem;
};