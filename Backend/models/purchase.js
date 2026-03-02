// 'use strict';
// const {
//   Model
// } = require('sequelize');
// module.exports = (sequelize, DataTypes) => {
//   class Purchase extends Model {
//     /**
//      * Helper method for defining associations.
//      * This method is not a part of Sequelize lifecycle.
//      * The `models/index` file will call this method automatically.
//      */
//     static associate(models) {
//       // define association here
//       if (models.Vendor) this.belongsTo(models.Vendor, { foreignKey: 'vendor_id' });
//       if (models.Store) this.belongsTo(models.Store, { foreignKey: 'store_id' });
//       if (models.EmployeeMaster) {
//         this.belongsTo(models.EmployeeMaster, { foreignKey: 'employee_id' });
//         this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'Creator' });
//         this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'Updater' });
//       }
//       if (models.purchase_item) this.hasMany(models.purchase_item, { foreignKey: 'purchase_id' });
//     }
//   }
//   Purchase.init({
//     purchase_id: {
//       type: DataTypes.INTEGER,
//       primaryKey: true,
//       autoIncrement: true
//     },
//     vendor_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'vendors',
//         key: 'vendor_id'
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
//     employee_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'employee_masters',
//         key: 'employee_id'
//       }
//     },
//     purchase_date: {
//       type: DataTypes.DATE,
//       allowNull: false
//     },
//     total_amount: {
//       type: DataTypes.DECIMAL(15, 2),
//       allowNull: false
//     },
//     discount_amount: {
//       type: DataTypes.DECIMAL(15, 2),
//       allowNull: false,
//       defaultValue: 0
//     },
//     final_amount: {
//       type: DataTypes.DECIMAL(15, 2),
//       allowNull: false
//     },
//     payment_mode: {
//       type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
//       allowNull: false
//     },
//     is_credit: {
//       type: DataTypes.BOOLEAN,
//       allowNull: false,
//       defaultValue: false
//     },
//     created_at: {
//       type: DataTypes.DATE,
//       allowNull: false
//     },
//     updated_at: {
//       type: DataTypes.DATE,
//       allowNull: false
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
//     modelName: 'Purchase',
//     tableName: 'purchases',
//     timestamps: true,
//     createdAt: 'created_at',
//     updatedAt: 'updated_at',
//     deletedAt: 'deleted_at',
//     paranoid: true
//   });
//   return Purchase;
// };





'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Purchase extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      if (models.Vendor) this.belongsTo(models.Vendor, { foreignKey: 'vendor_id' });
      if (models.Store) this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.hasMany(models.CreditLedger, { 
        foreignKey: 'reference_id',
        scope: {
          reference_type: 'Purchase'
        },
        constraints: false // This is important to avoid foreign key issues
      });
      
      if (models.EmployeeMaster) {
        this.belongsTo(models.EmployeeMaster, { foreignKey: 'employee_id' });
        this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'Creator' });
        this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'Updater' });
      }
      // Fix: Use the correct model name and alias
      if (models.purchase_item) this.hasMany(models.purchase_item, { 
        foreignKey: 'purchase_id',
        as: 'PurchaseItems'  // Define the alias explicitly
      });
    }
  }
  Purchase.init(
    {
      purchase_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      vendor_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'vendors',
          key: 'vendor_id'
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
      employee_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'employee_masters',
          key: 'employee_id'
        }
      },
      purchase_date: {
        type: DataTypes.DATE,
        allowNull: false
      },
      total_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
      },
      discount_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0
      },
      final_amount: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false
      },
      payment_mode: {
        type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
        allowNull: false
      },
      is_credit: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false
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
    },
    {
      sequelize,
      modelName: 'Purchase',
      tableName: 'purchases',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
      paranoid: true
    }
  );
  
  return Purchase;
};