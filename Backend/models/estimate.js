// 'use strict';
// const { Model } = require('sequelize');
// module.exports = (sequelize, DataTypes) => {
//   class Estimate extends Model {
//     /**
//      * Helper method for defining associations.
//      * This method is not a part of Sequelize lifecycle.
//      * The `models/index` file will call this method automatically.
//      */
//     static associate(models) {
//       // Define associations
//       this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
//       this.belongsTo(models.Store, { foreignKey: 'store_id' });
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'employee_id' });
//       this.hasMany(models.EstimateItem, { foreignKey: 'estimate_id' });
      
//       // Self-referential for created_by/updated_by
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
//     }
//   }
//   Estimate.init({
//     estimate_id: {
//       type: DataTypes.INTEGER,
//       primaryKey: true,
//       autoIncrement: true
//     },
//     estimate_number: {
//       type: DataTypes.STRING(50),
//       allowNull: false,
//       unique: true
//     },
//     customer_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'customers',
//         key: 'customer_id'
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
//     estimate_date: {
//       type: DataTypes.DATE,
//       allowNull: false,
//       defaultValue: DataTypes.NOW
//     },
//     validity_days: {
//       type: DataTypes.INTEGER,
//       allowNull: true
//     },
//     expiry_date: {
//       type: DataTypes.DATEONLY,
//       allowNull: true
//     },
//     payment_mode: {
//       type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
//       allowNull: false
//     },
//     status: {
//       type: DataTypes.ENUM('Active', 'Converted', 'Expired', 'Cancelled'),
//       allowNull: true
//     },
//     total_amount: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false
//     },
//     discount_amount: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false,
//       defaultValue: 0
//     },
//     final_amount: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false
//     },
//     is_credit: {
//       type: DataTypes.BOOLEAN,
//       defaultValue: false
//     },
//     notes: {
//       type: DataTypes.TEXT,
//       allowNull: true
//     },
//     created_at: {
//       type: DataTypes.DATE,
//       defaultValue: DataTypes.NOW
//     },
//     updated_at: {
//       type: DataTypes.DATE,
//       defaultValue: DataTypes.NOW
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
//     }
//   }, {
//     sequelize,
//     modelName: 'Estimate',
//     tableName: 'estimates',
//     timestamps: false,
//     hooks: {
//       beforeCreate: async (estimate) => {
//         console.log('Running beforeCreate hook for Estimate');
//         try {
//           const lastEstimate = await Estimate.findOne({
//             order: [['estimate_id', 'DESC']]
//           });
//           console.log('Last estimate:', lastEstimate ? lastEstimate.estimate_number : 'None');
          
//           let nextNumber = 1;
//           if (lastEstimate && lastEstimate.estimate_number) {
//             const lastNumber = parseInt(lastEstimate.estimate_number.split('-')[1], 10);
//             if (!isNaN(lastNumber)) {
//               nextNumber = lastNumber + 1;
//             }
//           }
          
//           estimate.estimate_number = `EST-${String(nextNumber).padStart(4, '0')}`;
//           console.log(`Generated estimate_number: ${estimate.estimate_number}`);
//         } catch (error) {
//           console.error('Error in beforeCreate hook:', error.message);
//           throw error;
//         }
//       }
//     }
//   });
//   return Estimate;
// };


'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Estimate extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define associations
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'employee_id' });
      this.hasMany(models.EstimateItem, { foreignKey: 'estimate_id' });
      
      // Self-referential for created_by/updated_by
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
    }
  }
  Estimate.init({
    estimate_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    estimate_number: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'customers',
        key: 'customer_id'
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
    estimate_date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    validity_days: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    expiry_date: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    payment_mode: {
      type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('Active', 'Converted', 'Expired', 'Cancelled'),
      allowNull: true
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    discount_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0
    },
    final_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    is_credit: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    converted_sale_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    round_off: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    cancel_reason: {
      type: DataTypes.TEXT,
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
    }
  }, {
    sequelize,
    modelName: 'Estimate',
    tableName: 'estimates',
    timestamps: false,
    hooks: {
      beforeCreate: async (estimate) => {
        console.log('Running beforeCreate hook for Estimate');
        try {
          const lastEstimate = await Estimate.findOne({
            order: [['estimate_id', 'DESC']]
          });
          console.log('Last estimate:', lastEstimate ? lastEstimate.estimate_number : 'None');
          
          let nextNumber = 1;
          if (lastEstimate && lastEstimate.estimate_number) {
            const lastNumber = parseInt(lastEstimate.estimate_number.split('-')[1], 10);
            if (!isNaN(lastNumber)) {
              nextNumber = lastNumber + 1;
            }
          }
          
          estimate.estimate_number = `EST-${String(nextNumber).padStart(4, '0')}`;
          console.log(`Generated estimate_number: ${estimate.estimate_number}`);
        } catch (error) {
          console.error('Error in beforeCreate hook:', error.message);
          throw error;
        }
      }
    }
  });
  return Estimate;
};