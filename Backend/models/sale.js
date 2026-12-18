// 'use strict';
// const { Model } = require('sequelize');
// module.exports = (sequelize, DataTypes) => {
//   class Sale extends Model {
//     /**
//      * Helper method for defining associations.
//      * This method is not a part of Sequelize lifecycle.
//      * The `models/index` file will call this method automatically.
//      */
//     static associate(models) {
//       // Define associations
//       this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
//       this.belongsTo(models.Store, { foreignKey: 'store_id' });
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'employee_id', as: 'employee' });
//       this.hasMany(models.SaleItems, { foreignKey: 'sale_id' });
//       this.hasMany(models.ExchangeProduct, { foreignKey: 'sale_id' });
//       this.hasMany(models.CreditLedger, {
//         foreignKey: 'reference_id',
//         scope: {
//           reference_type: 'Sale'
//         },
//         constraints: false // This is important to avoid foreign key issues
//       });
     
//       // Self-referential for created_by/updated_by
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
//     }
//   }
//   Sale.init({
//     sale_id: {
//       type: DataTypes.INTEGER,
//       primaryKey: true,
//       autoIncrement: true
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
//     sale_date: {
//       type: DataTypes.DATE,
//       allowNull: false,
//       defaultValue: DataTypes.NOW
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
//     payment_mode: {
//       type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
//       allowNull: false
//     },
//     is_credit: {
//       type: DataTypes.BOOLEAN,
//       defaultValue: false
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
//     },
//     is_deleted: {
//       type: DataTypes.BOOLEAN,
//       defaultValue: false
//     }
//   }, {
//     sequelize,
//     modelName: 'Sale',
//     tableName: 'sales',
//     timestamps: false
//   });
//   return Sale;
// };




// 'use strict';
// const { Model } = require('sequelize');
// // const { Model } = require('sequelize');
// module.exports = (sequelize, DataTypes) => {
//   class Sale extends Model {
//     /**
//      * Helper method for defining associations.
//      * This method is not a part of Sequelize lifecycle.
//      * The `models/index` file will call this method automatically.
//      */
//     static associate(models) {
//       // Define associations
//       this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
//       this.belongsTo(models.Store, { foreignKey: 'store_id' });
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'employee_id', as: 'employee' });
//       this.hasMany(models.SaleItems, { foreignKey: 'sale_id' });
//       this.hasMany(models.ExchangeProduct, { foreignKey: 'sale_id' });
//       this.hasMany(models.CreditLedger, {
     
//         foreignKey: 'reference_id',
//         scope: {
//           reference_type: 'Sale'
//         },
//         constraints: false // This is important to avoid foreign key issues
       
//         // constraints: false // This is important to avoid foreign key issues
//       });
     
     
//       // Self-referential for created_by/updated_by
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
//     }
//   }
//   Sale.init({
//     sale_id: {
//       type: DataTypes.INTEGER,
//       primaryKey: true,
//       autoIncrement: true
//     },
//     invoice_id: {
//       type: DataTypes.STRING,
//       allowNull: false,
//       unique: true
//     },
//     invoice_id: {
//       type: DataTypes.STRING,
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
//     sale_date: {
//       type: DataTypes.DATE,
//       allowNull: false,
//       defaultValue: DataTypes.NOW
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
//     payment_mode: {
//       type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
//       allowNull: false
//     },
//     is_credit: {
//       type: DataTypes.BOOLEAN,
//       defaultValue: false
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
//     },
//     // is_deleted: {
//     //   type: DataTypes.BOOLEAN,
//     //   defaultValue: false
//     // }
//     // is_deleted: {
//     //   type: DataTypes.BOOLEAN,
//     //   defaultValue: false
//     // }
//   }, {
//     sequelize,
//     modelName: 'Sale',
//     tableName: 'sales',
//     timestamps: false,
//     hooks: {
//       beforeCreate: async (sale) => {
//         // Find the highest invoice number to determine the next one
//         const lastSale = await Sale.findOne({
//           order: [['sale_id', 'DESC']]
//         });
        
//         // Generate the next invoice number in the format "Inv-0001"
//         let nextNumber = 1;
//         if (lastSale && lastSale.invoice_id) {
//           // Extract number from the last invoice_id (assuming format "Inv-XXXX")
//           const lastNumber = parseInt(lastSale.invoice_id.split('-')[1], 10);
//           if (!isNaN(lastNumber)) {
//             nextNumber = lastNumber + 1;
//           }
//         }
        
//         // Format with leading zeros to ensure 4 digits
//         sale.invoice_id = `Inv-${String(nextNumber).padStart(4, '0')}`;
//       }
//     }
//   });
//   return Sale;
// };
 
 

'use strict';
const { Model } = require('sequelize');
// const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Sale extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define associations
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'employee_id', as: 'employee' });
      this.hasMany(models.SaleItems, { foreignKey: 'sale_id' });
      this.hasMany(models.ExchangeProduct, { foreignKey: 'sale_id' });
      if (models.BillPayment) {
        this.hasMany(models.BillPayment, {
          foreignKey: 'reference_id',
          scope: { reference_type: 'Sale' },
          constraints: false,
          as: 'Payments'
        });
      }
      this.hasMany(models.CreditLedger, {
     
        foreignKey: 'reference_id',
        scope: {
          reference_type: 'Sale'
        },
        constraints: false // This is important to avoid foreign key issues
       
        // constraints: false // This is important to avoid foreign key issues
      });
     
     
      // Self-referential for created_by/updated_by
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
    }
  }
  Sale.init({
    sale_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    invoice_id: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    invoice_id: {
      type: DataTypes.STRING,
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
    sale_date: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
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
    payment_mode: {
      type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Mixed'),
      allowNull: false
    },
    is_credit: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    status: {
      type: DataTypes.ENUM('Active', 'Cancelled'),
      allowNull: false,
      defaultValue: 'Active'
    },
    cancel_reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    cancelled_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    cancelled_by: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    is_interstate: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    taxable_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    cgst_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    sgst_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    igst_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    round_off: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    estimate_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    // GST e-invoice (from the IRP after the invoice is uploaded)
    irn: { type: DataTypes.STRING(64), allowNull: true },
    irn_ack_no: { type: DataTypes.STRING(30), allowNull: true },
    irn_ack_date: { type: DataTypes.DATE, allowNull: true },
    irn_signed_qr: { type: DataTypes.TEXT, allowNull: true },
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
    // is_deleted: {
    //   type: DataTypes.BOOLEAN,
    //   defaultValue: false
    // }
    // is_deleted: {
    //   type: DataTypes.BOOLEAN,
    //   defaultValue: false
    // }
  }, {
    sequelize,
    modelName: 'Sale',
    tableName: 'sales',
    timestamps: false,
    hooks: {
      beforeCreate: async (sale) => {
        // Find the highest invoice number to determine the next one
        const lastSale = await Sale.findOne({
          order: [['sale_id', 'DESC']]
        });
        
        // Generate the next invoice number in the format "Inv-0001"
        let nextNumber = 1;
        if (lastSale && lastSale.invoice_id) {
          // Extract number from the last invoice_id (assuming format "Inv-XXXX")
          const lastNumber = parseInt(lastSale.invoice_id.split('-')[1], 10);
          if (!isNaN(lastNumber)) {
            nextNumber = lastNumber + 1;
          }
        }
        
        // Format with leading zeros to ensure 4 digits
        sale.invoice_id = `Inv-${String(nextNumber).padStart(4, '0')}`;
      }
    }
  });
  return Sale;
};
 
 