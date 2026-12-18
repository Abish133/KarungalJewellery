// // // // 'use strict';
// // // // const {
// // // //   Model
// // // // } = require('sequelize');
// // // // module.exports = (sequelize, DataTypes) => {
// // // //   class SaleItems extends Model {
// // // //     /**
// // // //      * Helper method for defining associations.
// // // //      * This method is not a part of Sequelize lifecycle.
// // // //      * The `models/index` file will call this method automatically.
// // // //      */
// // // //     static associate(models) {
// // // //       // Define associations
// // // //       this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
// // // //       this.belongsTo(models.Product, { foreignKey: 'product_id' });
// // // //       this.belongsTo(models.Store, { foreignKey: 'store_id' });
      
// // // //       // Self-referential for created_by/updated_by
// // // //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
// // // //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
// // // //     }
// // // //   }
// // // //   SaleItems.init({
// // // //     sale_item_id: {
// // // //       type: DataTypes.INTEGER,
// // // //       primaryKey: true,
// // // //       autoIncrement: true
// // // //     },
// // // //     sale_id: {
// // // //       type: DataTypes.INTEGER,
// // // //       allowNull: false,
// // // //       references: {
// // // //         model: 'sales',
// // // //         key: 'sale_id'
// // // //       }
// // // //     },
// // // //     product_id: {
// // // //       type: DataTypes.INTEGER,
// // // //       allowNull: false,
// // // //       references: {
// // // //         model: 'products',
// // // //         key: 'product_id'
// // // //       }
// // // //     },
// // // //     store_id: {
// // // //       type: DataTypes.INTEGER,
// // // //       allowNull: false,
// // // //       references: {
// // // //         model: 'stores',
// // // //         key: 'store_id'
// // // //       }
// // // //     },
// // // //     weight: {
// // // //       type: DataTypes.DECIMAL(10, 2),
// // // //       allowNull: false
// // // //     },
// // // //     purity_percentage: {
// // // //       type: DataTypes.DECIMAL(5, 2),
// // // //       allowNull: false
// // // //     },
// // // //     fine_weight: {
// // // //       type: DataTypes.DECIMAL(10, 2),
// // // //       allowNull: false
// // // //     },
// // // //     rate_per_gram: {
// // // //       type: DataTypes.DECIMAL(10, 2),
// // // //       allowNull: false
// // // //     },
// // // //     making_charges: {
// // // //       type: DataTypes.DECIMAL(10, 2),
// // // //       allowNull: false
// // // //     },
// // // //     stone_charges: {
// // // //       type: DataTypes.DECIMAL(10, 2),
// // // //       allowNull: false,
// // // //       defaultValue: 0
// // // //     },
// // // //     wastage_percentage: {
// // // //       type: DataTypes.DECIMAL(5, 2),
// // // //       allowNull: false,
// // // //       defaultValue: 0
// // // //     },
// // // //     wastage_amount: {
// // // //       type: DataTypes.DECIMAL(10, 2),
// // // //       allowNull: false,
// // // //       defaultValue: 0
// // // //     },
// // // //     gst_percentage: {
// // // //       type: DataTypes.DECIMAL(5, 2),
// // // //       allowNull: false,
// // // //       defaultValue: 0
// // // //     },
// // // //     gst_amount: {
// // // //       type: DataTypes.DECIMAL(10, 2),
// // // //       allowNull: false,
// // // //       defaultValue: 0
// // // //     },
// // // //     item_price: {
// // // //       type: DataTypes.DECIMAL(10, 2),
// // // //       allowNull: false
// // // //     },
// // // //     quantity: {
// // // //       type: DataTypes.INTEGER,
// // // //       allowNull: false,
// // // //       defaultValue: 1
// // // //     },
// // // //     created_at: {
// // // //       type: DataTypes.DATE,
// // // //       defaultValue: DataTypes.NOW
// // // //     },
// // // //     updated_at: {
// // // //       type: DataTypes.DATE,
// // // //       defaultValue: DataTypes.NOW
// // // //     },
// // // //     created_by: {
// // // //       type: DataTypes.INTEGER,
// // // //       allowNull: true,
// // // //       references: {
// // // //         model: 'employee_masters',
// // // //         key: 'employee_id'
// // // //       }
// // // //     },
// // // //     updated_by: {
// // // //       type: DataTypes.INTEGER,
// // // //       allowNull: true,
// // // //       references: {
// // // //         model: 'employee_masters',
// // // //         key: 'employee_id'
// // // //       }
// // // //     },
    
// // // //   }, {
// // // //     sequelize,
// // // //     modelName: 'SaleItems',
// // // //     tableName: 'sale_items',
// // // //     timestamps: false
// // // //   });
// // // //   return SaleItems;
// // // // };





// // // 'use strict';
// // // const { Model } = require('sequelize');
// // // module.exports = (sequelize, DataTypes) => {
// // //   class SaleItems extends Model {
// // //     /**
// // //      * Helper method for defining associations.
// // //      * This method is not a part of Sequelize lifecycle.
// // //      * The `models/index` file will call this method automatically.
// // //      */
// // //     static associate(models) {
// // //       // Define associations
// // //       this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
// // //       this.belongsTo(models.Product, { foreignKey: 'product_id' });
// // //       this.belongsTo(models.Store, { foreignKey: 'store_id' });
      
// // //       // Self-referential for created_by/updated_by
// // //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
// // //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
// // //     }
// // //   }
// // //   SaleItems.init({
// // //     sale_item_id: {
// // //       type: DataTypes.INTEGER,
// // //       primaryKey: true,
// // //       autoIncrement: true
// // //     },
// // //     sale_id: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       references: {
// // //         model: 'sales',
// // //         key: 'sale_id'
// // //       }
// // //     },
// // //     product_id: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       references: {
// // //         model: 'products',
// // //         key: 'product_id'
// // //       }
// // //     },
// // //     store_id: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       references: {
// // //         model: 'stores',
// // //         key: 'store_id'
// // //       }
// // //     },
// // //     weight: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     hsn_code: {
// // //       type: DataTypes.STRING(15),
// // //       allowNull: true,
// // //       comment: 'Harmonized System Nomenclature code for the product'
// // //     },
// // //     purity_percentage: {
// // //       type: DataTypes.DECIMAL(5, 2),
// // //       allowNull: false
// // //     },
// // //     fine_weight: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     rate_per_gram: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     making_charges: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     stone_charges: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     wastage_percentage: {
// // //       type: DataTypes.DECIMAL(5, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     wastage_amount: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     gst_percentage: {
// // //       type: DataTypes.DECIMAL(5, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     gst_amount: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     item_price: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     quantity: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       defaultValue: 1
// // //     },
// // //     created_at: {
// // //       type: DataTypes.DATE,
// // //       defaultValue: DataTypes.NOW
// // //     },
// // //     updated_at: {
// // //       type: DataTypes.DATE,
// // //       defaultValue: DataTypes.NOW
// // //     },
// // //     created_by: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: true,
// // //       references: {
// // //         model: 'employee_masters',
// // //         key: 'employee_id'
// // //       }
// // //     },
// // //     updated_by: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: true,
// // //       references: {
// // //         model: 'employee_masters',
// // //         key: 'employee_id'
// // //       }
// // //     },
// // //   }, {
// // //     sequelize,
// // //     modelName: 'SaleItems',
// // //     tableName: 'sale_items',
// // //     timestamps: false
// // //   });
// // //   return SaleItems;
// // // };







// // // 'use strict';
// // // const {
// // //   Model
// // // } = require('sequelize');
// // // module.exports = (sequelize, DataTypes) => {
// // //   class SaleItems extends Model {
// // //     /**
// // //      * Helper method for defining associations.
// // //      * This method is not a part of Sequelize lifecycle.
// // //      * The `models/index` file will call this method automatically.
// // //      */
// // //     static associate(models) {
// // //       // Define associations
// // //       this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
// // //       this.belongsTo(models.Product, { foreignKey: 'product_id' });
// // //       this.belongsTo(models.Store, { foreignKey: 'store_id' });
      
// // //       // Self-referential for created_by/updated_by
// // //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
// // //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
// // //     }
// // //   }
// // //   SaleItems.init({
// // //     sale_item_id: {
// // //       type: DataTypes.INTEGER,
// // //       primaryKey: true,
// // //       autoIncrement: true
// // //     },
// // //     sale_id: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       references: {
// // //         model: 'sales',
// // //         key: 'sale_id'
// // //       }
// // //     },
// // //     product_id: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       references: {
// // //         model: 'products',
// // //         key: 'product_id'
// // //       }
// // //     },
// // //     store_id: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       references: {
// // //         model: 'stores',
// // //         key: 'store_id'
// // //       }
// // //     },
// // //     weight: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     purity_percentage: {
// // //       type: DataTypes.DECIMAL(5, 2),
// // //       allowNull: false
// // //     },
// // //     fine_weight: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     rate_per_gram: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     making_charges: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     stone_charges: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     wastage_percentage: {
// // //       type: DataTypes.DECIMAL(5, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     wastage_amount: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     gst_percentage: {
// // //       type: DataTypes.DECIMAL(5, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     gst_amount: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     item_price: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     quantity: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       defaultValue: 1
// // //     },
// // //     created_at: {
// // //       type: DataTypes.DATE,
// // //       defaultValue: DataTypes.NOW
// // //     },
// // //     updated_at: {
// // //       type: DataTypes.DATE,
// // //       defaultValue: DataTypes.NOW
// // //     },
// // //     created_by: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: true,
// // //       references: {
// // //         model: 'employee_masters',
// // //         key: 'employee_id'
// // //       }
// // //     },
// // //     updated_by: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: true,
// // //       references: {
// // //         model: 'employee_masters',
// // //         key: 'employee_id'
// // //       }
// // //     },
    
// // //   }, {
// // //     sequelize,
// // //     modelName: 'SaleItems',
// // //     tableName: 'sale_items',
// // //     timestamps: false
// // //   });
// // //   return SaleItems;
// // // };





// // 'use strict';
// // const { Model } = require('sequelize');
// // module.exports = (sequelize, DataTypes) => {
// //   class SaleItems extends Model {
// //     /**
// //      * Helper method for defining associations.
// //      * This method is not a part of Sequelize lifecycle.
// //      * The `models/index` file will call this method automatically.
// //      */
// //     static associate(models) {
// //       // Define associations
// //       this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
// //       this.belongsTo(models.Product, { foreignKey: 'product_id' });
// //       this.belongsTo(models.Store, { foreignKey: 'store_id' });
      
// //       // Self-referential for created_by/updated_by
// //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
// //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
// //     }
// //   }
// //   SaleItems.init({
// //     sale_item_id: {
// //       type: DataTypes.INTEGER,
// //       primaryKey: true,
// //       autoIncrement: true
// //     },
// //     sale_id: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       references: {
// //         model: 'sales',
// //         key: 'sale_id'
// //       }
// //     },
// //     product_id: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       references: {
// //         model: 'products',
// //         key: 'product_id'
// //       }
// //     },
// //     store_id: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       references: {
// //         model: 'stores',
// //         key: 'store_id'
// //       }
// //     },
// //     weight: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     hsn_code: {
// //       type: DataTypes.STRING(15),
// //       allowNull: true,
// //       comment: 'Harmonized System Nomenclature code for the product'
// //     },
// //     purity_percentage: {
// //       type: DataTypes.DECIMAL(5, 2),
// //       allowNull: false
// //     },
// //     fine_weight: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     rate_per_gram: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     making_charges: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     stone_charges: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     wastage_percentage: {
// //       type: DataTypes.DECIMAL(5, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     wastage_amount: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     gst_percentage: {
// //       type: DataTypes.DECIMAL(5, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     gst_amount: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     item_price: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     quantity: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       defaultValue: 1
// //     },
// //     created_at: {
// //       type: DataTypes.DATE,
// //       defaultValue: DataTypes.NOW
// //     },
// //     updated_at: {
// //       type: DataTypes.DATE,
// //       defaultValue: DataTypes.NOW
// //     },
// //     created_by: {
// //       type: DataTypes.INTEGER,
// //       allowNull: true,
// //       references: {
// //         model: 'employee_masters',
// //         key: 'employee_id'
// //       }
// //     },
// //     updated_by: {
// //       type: DataTypes.INTEGER,
// //       allowNull: true,
// //       references: {
// //         model: 'employee_masters',
// //         key: 'employee_id'
// //       }
// //     },
// //   }, {
// //     sequelize,
// //     modelName: 'SaleItems',
// //     tableName: 'sale_items',
// //     timestamps: false
// //   });
// //   return SaleItems;
// // };






// 'use strict';
// const { Model } = require('sequelize');
// module.exports = (sequelize, DataTypes) => {
//   class SaleItems extends Model {
//     /**
//      * Helper method for defining associations.
//      * This method is not a part of Sequelize lifecycle.
//      * The `models/index` file will call this method automatically.
//      */
//     static associate(models) {
//       // Define associations
//       this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
//       this.belongsTo(models.Product, { foreignKey: 'product_id' });
//       this.belongsTo(models.Store, { foreignKey: 'store_id' });
      
//       // Self-referential for created_by/updated_by
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
//     }
//   }
//   SaleItems.init({
//     sale_item_id: {
//       type: DataTypes.INTEGER,
//       primaryKey: true,
//       autoIncrement: true
//     },
//     sale_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'sales',
//         key: 'sale_id'
//       }
//     },
//     product_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'products',
//         key: 'product_id'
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
//     weight: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false
//     },
//     hsn_code: {
//       type: DataTypes.STRING(15),
//       allowNull: true,
//       comment: 'Harmonized System Nomenclature code for the product'
//     },
//     purity_percentage: {
//       type: DataTypes.DECIMAL(5, 3),
//       allowNull: false
//     },
//     fine_weight: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false
//     },
//     rate_per_gram: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false
//     },
   
//     stone_charges: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false,
//       defaultValue: 0
//     },
//    stone_weight: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false
//     },
//     net_weight: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false
//     },
//     gst_percentage: {
//       type: DataTypes.DECIMAL(5, 3),
//       allowNull: false,
//       defaultValue: 0
//     },
//     gst_amount: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false,
//       defaultValue: 0
//     },
//     item_price: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false
//     },
//     value_added:{
//       type: DataTypes.DECIMAL(10,3),
//       allowNull: false
//     },
//     quantity: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       defaultValue: 1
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
//   }, {
//     sequelize,
//     modelName: 'SaleItems',
//     tableName: 'sale_items',
//     timestamps: false
//   });
//   return SaleItems;
// };

// // // 'use strict';
// // // const {
// // //   Model
// // // } = require('sequelize');
// // // module.exports = (sequelize, DataTypes) => {
// // //   class SaleItems extends Model {
// // //     /**
// // //      * Helper method for defining associations.
// // //      * This method is not a part of Sequelize lifecycle.
// // //      * The `models/index` file will call this method automatically.
// // //      */
// // //     static associate(models) {
// // //       // Define associations
// // //       this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
// // //       this.belongsTo(models.Product, { foreignKey: 'product_id' });
// // //       this.belongsTo(models.Store, { foreignKey: 'store_id' });
      
// // //       // Self-referential for created_by/updated_by
// // //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
// // //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
// // //     }
// // //   }
// // //   SaleItems.init({
// // //     sale_item_id: {
// // //       type: DataTypes.INTEGER,
// // //       primaryKey: true,
// // //       autoIncrement: true
// // //     },
// // //     sale_id: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       references: {
// // //         model: 'sales',
// // //         key: 'sale_id'
// // //       }
// // //     },
// // //     product_id: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       references: {
// // //         model: 'products',
// // //         key: 'product_id'
// // //       }
// // //     },
// // //     store_id: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       references: {
// // //         model: 'stores',
// // //         key: 'store_id'
// // //       }
// // //     },
// // //     weight: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     purity_percentage: {
// // //       type: DataTypes.DECIMAL(5, 2),
// // //       allowNull: false
// // //     },
// // //     fine_weight: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     rate_per_gram: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     making_charges: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     stone_charges: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     wastage_percentage: {
// // //       type: DataTypes.DECIMAL(5, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     wastage_amount: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     gst_percentage: {
// // //       type: DataTypes.DECIMAL(5, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     gst_amount: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     item_price: {
// // //       type: DataTypes.DECIMAL(10, 2),
// // //       allowNull: false
// // //     },
// // //     quantity: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       defaultValue: 1
// // //     },
// // //     created_at: {
// // //       type: DataTypes.DATE,
// // //       defaultValue: DataTypes.NOW
// // //     },
// // //     updated_at: {
// // //       type: DataTypes.DATE,
// // //       defaultValue: DataTypes.NOW
// // //     },
// // //     created_by: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: true,
// // //       references: {
// // //         model: 'employee_masters',
// // //         key: 'employee_id'
// // //       }
// // //     },
// // //     updated_by: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: true,
// // //       references: {
// // //         model: 'employee_masters',
// // //         key: 'employee_id'
// // //       }
// // //     },
    
// // //   }, {
// // //     sequelize,
// // //     modelName: 'SaleItems',
// // //     tableName: 'sale_items',
// // //     timestamps: false
// // //   });
// // //   return SaleItems;
// // // };





// // 'use strict';
// // const { Model } = require('sequelize');
// // module.exports = (sequelize, DataTypes) => {
// //   class SaleItems extends Model {
// //     /**
// //      * Helper method for defining associations.
// //      * This method is not a part of Sequelize lifecycle.
// //      * The `models/index` file will call this method automatically.
// //      */
// //     static associate(models) {
// //       // Define associations
// //       this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
// //       this.belongsTo(models.Product, { foreignKey: 'product_id' });
// //       this.belongsTo(models.Store, { foreignKey: 'store_id' });
      
// //       // Self-referential for created_by/updated_by
// //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
// //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
// //     }
// //   }
// //   SaleItems.init({
// //     sale_item_id: {
// //       type: DataTypes.INTEGER,
// //       primaryKey: true,
// //       autoIncrement: true
// //     },
// //     sale_id: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       references: {
// //         model: 'sales',
// //         key: 'sale_id'
// //       }
// //     },
// //     product_id: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       references: {
// //         model: 'products',
// //         key: 'product_id'
// //       }
// //     },
// //     store_id: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       references: {
// //         model: 'stores',
// //         key: 'store_id'
// //       }
// //     },
// //     weight: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     hsn_code: {
// //       type: DataTypes.STRING(15),
// //       allowNull: true,
// //       comment: 'Harmonized System Nomenclature code for the product'
// //     },
// //     purity_percentage: {
// //       type: DataTypes.DECIMAL(5, 2),
// //       allowNull: false
// //     },
// //     fine_weight: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     rate_per_gram: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     making_charges: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     stone_charges: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     wastage_percentage: {
// //       type: DataTypes.DECIMAL(5, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     wastage_amount: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     gst_percentage: {
// //       type: DataTypes.DECIMAL(5, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     gst_amount: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     item_price: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     quantity: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       defaultValue: 1
// //     },
// //     created_at: {
// //       type: DataTypes.DATE,
// //       defaultValue: DataTypes.NOW
// //     },
// //     updated_at: {
// //       type: DataTypes.DATE,
// //       defaultValue: DataTypes.NOW
// //     },
// //     created_by: {
// //       type: DataTypes.INTEGER,
// //       allowNull: true,
// //       references: {
// //         model: 'employee_masters',
// //         key: 'employee_id'
// //       }
// //     },
// //     updated_by: {
// //       type: DataTypes.INTEGER,
// //       allowNull: true,
// //       references: {
// //         model: 'employee_masters',
// //         key: 'employee_id'
// //       }
// //     },
// //   }, {
// //     sequelize,
// //     modelName: 'SaleItems',
// //     tableName: 'sale_items',
// //     timestamps: false
// //   });
// //   return SaleItems;
// // };







// // 'use strict';
// // const {
// //   Model
// // } = require('sequelize');
// // module.exports = (sequelize, DataTypes) => {
// //   class SaleItems extends Model {
// //     /**
// //      * Helper method for defining associations.
// //      * This method is not a part of Sequelize lifecycle.
// //      * The `models/index` file will call this method automatically.
// //      */
// //     static associate(models) {
// //       // Define associations
// //       this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
// //       this.belongsTo(models.Product, { foreignKey: 'product_id' });
// //       this.belongsTo(models.Store, { foreignKey: 'store_id' });
      
// //       // Self-referential for created_by/updated_by
// //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
// //       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
// //     }
// //   }
// //   SaleItems.init({
// //     sale_item_id: {
// //       type: DataTypes.INTEGER,
// //       primaryKey: true,
// //       autoIncrement: true
// //     },
// //     sale_id: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       references: {
// //         model: 'sales',
// //         key: 'sale_id'
// //       }
// //     },
// //     product_id: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       references: {
// //         model: 'products',
// //         key: 'product_id'
// //       }
// //     },
// //     store_id: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       references: {
// //         model: 'stores',
// //         key: 'store_id'
// //       }
// //     },
// //     weight: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     purity_percentage: {
// //       type: DataTypes.DECIMAL(5, 2),
// //       allowNull: false
// //     },
// //     fine_weight: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     rate_per_gram: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     making_charges: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     stone_charges: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     wastage_percentage: {
// //       type: DataTypes.DECIMAL(5, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     wastage_amount: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     gst_percentage: {
// //       type: DataTypes.DECIMAL(5, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     gst_amount: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false,
// //       defaultValue: 0
// //     },
// //     item_price: {
// //       type: DataTypes.DECIMAL(10, 2),
// //       allowNull: false
// //     },
// //     quantity: {
// //       type: DataTypes.INTEGER,
// //       allowNull: false,
// //       defaultValue: 1
// //     },
// //     created_at: {
// //       type: DataTypes.DATE,
// //       defaultValue: DataTypes.NOW
// //     },
// //     updated_at: {
// //       type: DataTypes.DATE,
// //       defaultValue: DataTypes.NOW
// //     },
// //     created_by: {
// //       type: DataTypes.INTEGER,
// //       allowNull: true,
// //       references: {
// //         model: 'employee_masters',
// //         key: 'employee_id'
// //       }
// //     },
// //     updated_by: {
// //       type: DataTypes.INTEGER,
// //       allowNull: true,
// //       references: {
// //         model: 'employee_masters',
// //         key: 'employee_id'
// //       }
// //     },
    
// //   }, {
// //     sequelize,
// //     modelName: 'SaleItems',
// //     tableName: 'sale_items',
// //     timestamps: false
// //   });
// //   return SaleItems;
// // };





// 'use strict';
// const { Model } = require('sequelize');
// module.exports = (sequelize, DataTypes) => {
//   class SaleItems extends Model {
//     /**
//      * Helper method for defining associations.
//      * This method is not a part of Sequelize lifecycle.
//      * The `models/index` file will call this method automatically.
//      */
//     static associate(models) {
//       // Define associations
//       this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
//       this.belongsTo(models.Product, { foreignKey: 'product_id' });
//       this.belongsTo(models.Store, { foreignKey: 'store_id' });
      
//       // Self-referential for created_by/updated_by
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
//       this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
//     }
//   }
//   SaleItems.init({
//     sale_item_id: {
//       type: DataTypes.INTEGER,
//       primaryKey: true,
//       autoIncrement: true
//     },
//     sale_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'sales',
//         key: 'sale_id'
//       }
//     },
//     product_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'products',
//         key: 'product_id'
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
//     weight: {
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false
//     },
//     hsn_code: {
//       type: DataTypes.STRING(15),
//       allowNull: true,
//       comment: 'Harmonized System Nomenclature code for the product'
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
//       type: DataTypes.DECIMAL(10, 2),
//       allowNull: false
//     },
//     quantity: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       defaultValue: 1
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
//   }, {
//     sequelize,
//     modelName: 'SaleItems',
//     tableName: 'sale_items',
//     timestamps: false
//   });
//   return SaleItems;
// };






'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class SaleItems extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define associations
      this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
      this.belongsTo(models.Product, { foreignKey: 'product_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      
      // Self-referential for created_by/updated_by
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
    }
  }
  SaleItems.init({
    sale_item_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    sale_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'sales',
        key: 'sale_id'
      }
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'products',
        key: 'product_id'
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
    weight: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false
    },
    hsn_code: {
      type: DataTypes.STRING(15),
      allowNull: true,
      comment: 'Harmonized System Nomenclature code for the product'
    },
    huid: {
      type: DataTypes.STRING(20),
      allowNull: true,
      comment: 'BIS hallmark unique ID of the piece sold'
    },
    purity_percentage: {
      type: DataTypes.DECIMAL(5, 3),
      allowNull: false
    },
    fine_weight: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false
    },
    rate_per_gram: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false
    },
   
    stone_charges: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false,
      defaultValue: 0
    },
   stone_weight: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false
    },
    net_weight: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false
    },
    gst_percentage: {
      type: DataTypes.DECIMAL(5, 3),
      allowNull: false,
      defaultValue: 0
    },
    gst_amount: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false,
      defaultValue: 0
    },
    item_price: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false
    },
    value_added:{
      type: DataTypes.DECIMAL(10,3),
      allowNull: false,
      defaultValue: 0
    },
    discount_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      defaultValue: 0
    },
    rate_basis: {
      type: DataTypes.ENUM('fine', 'purity'),
      allowNull: false,
      defaultValue: 'fine'
    },
    piece_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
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
  }, {
    sequelize,
    modelName: 'SaleItems',
    tableName: 'sale_items',
    timestamps: false
  });
  return SaleItems;
};