// // // 'use strict';
// // // const {
// // //   Model
// // // } = require('sequelize');
// // // module.exports = (sequelize, DataTypes) => {
// // //   class Product extends Model {
// // //     /**
// // //      * Helper method for defining associations.
// // //      * This method is not a part of Sequelize lifecycle.
// // //      * The `models/index` file will call this method automatically.
// // //      */
// // //     static associate(models) {
// // //       // Define associations
// // //       if (models.Category) this.belongsTo(models.Category, { foreignKey: 'category_id' });
// // //       if (models.Subcategory) this.belongsTo(models.Subcategory, { foreignKey: 'subcategory_id' });

// // //       // Check if models exist before setting up associations
// // //       if (models.Inventory) this.hasMany(models.Inventory, { foreignKey: 'product_id' });
// // //       if (models.SaleItems) this.hasMany(models.SaleItems, { foreignKey: 'product_id' });
// // //       if (models.EstimateItems) this.hasMany(models.EstimateItems, { foreignKey: 'product_id' });

// // //       // Self-referential for created_by/updated_by
// // //       if (models.EmployeeMaster) {
// // //         this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
// // //         this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
// // //       }
// // //     }
// // //   }
// // //   Product.init({
// // //     product_id: {
// // //       type: DataTypes.INTEGER,
// // //       primaryKey: true,
// // //       autoIncrement: true
// // //     },
// // //     product_code: {
// // //       type: DataTypes.STRING(100),
// // //       allowNull: false,
// // //       unique: true
// // //     },
// // //     hsn_code: {
// // //       type: DataTypes.STRING(100),
// // //       allowNull: true,
// // //       unique: true
// // //     },
// // //       huid: {
// // //       type: DataTypes.STRING(100),
// // //       allowNull: true,
// // //       unique: true
// // //     },
// // //     product_name: {
// // //       type: DataTypes.STRING(100),
// // //       allowNull: true
// // //     },
// // //     category_id: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       references: {
// // //         model: 'categories',
// // //         key: 'category_id'
// // //       }
// // //     },
// // //     subcategory_id: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       references: {
// // //         model: 'subcategories',
// // //         key: 'subcategory_id'
// // //       }
// // //     },
// // //     weight: {
// // //       type: DataTypes.DECIMAL(10, 3),
// // //       allowNull: false
// // //     },
// // //     purity_percentage: {
// // //       type: DataTypes.DECIMAL(5, 3),
// // //       allowNull: false
// // //     },
// // //     fine_weight: {
// // //       type: DataTypes.DECIMAL(10, 3),
// // //       allowNull: false
// // //     },
// // //     value_added: {
// // //       type: DataTypes.DECIMAL(10, 3),
// // //       allowNull: false
// // //     },
// // //     stone_weight: {
// // //       type: DataTypes.DECIMAL(10, 3),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     stone_charges: {
// // //       type: DataTypes.DECIMAL(10, 3),
// // //       allowNull: false,
// // //       defaultValue: 0
// // //     },
// // //     quantity: {
// // //       type: DataTypes.INTEGER,
// // //       allowNull: false,
// // //       defaultValue: 1
// // //     },
// // //     // product_images: {
// // //     //   type: DataTypes.TEXT,
// // //     //   allowNull: true,
// // //     //   get() {
// // //     //     const rawValue = this.getDataValue('product_images');
// // //     //     return rawValue ? JSON.parse(rawValue) : [];
// // //     //   },
// // //     //   set(value) {
// // //     //     this.setDataValue('product_images', JSON.stringify(value));
// // //     //   }
// // //     // },
// // //     product_images: {
// // //       type: DataTypes.TEXT('long'), // Change here
// // //       allowNull: true,
// // //       get() {
// // //         const rawValue = this.getDataValue('product_images');
// // //         return rawValue ? JSON.parse(rawValue) : [];
// // //       },
// // //       set(value) {
// // //         this.setDataValue('product_images', JSON.stringify(value));
// // //       }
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
// // //      is_Seconds: {
// // //       type: DataTypes.BOOLEAN,
// // //       defaultValue: false
// // //     },
// // //     is_deleted: {
// // //       type: DataTypes.BOOLEAN,
// // //       defaultValue: false
// // //     },
// // //     deleted_at: {
// // //       type: DataTypes.DATE,
// // //       allowNull: true
// // //     }
// // //   }, {
// // //     sequelize,
// // //     modelName: 'Product',
// // //     tableName: 'products',
// // //     timestamps: false,
// // //     paranoid: true,
// // //     hooks: {
// // //       // This hook runs after a product is created
// // //       afterCreate: async (product, options) => {
// // //         try {
// // //           // Get the Inventory model
// // //           const Inventory = sequelize.models.Inventory;
// // //           const EmployeeMaster = sequelize.models.EmployeeMaster;

// // //           let storeId = null;
// // //           if (product.created_by) {
// // //             const employee = await EmployeeMaster.findByPk(product.created_by);
// // //             if (employee && employee.store_id) {
// // //               storeId = employee.store_id;
// // //             }
// // //           }

// // //           // Create inventory record
// // //           await Inventory.create({
// // //             store_id: storeId, // Default store ID
// // //             product_id: product.product_id,
// // //             weight: product.weight,
// // //             available_quantity: product.quantity, // Default quantity
// // //             reserved_quantity: 0,
// // //             created_by: product.created_by,
// // //             updated_by: product.updated_by
// // //           }, { transaction: options.transaction }); // Use the same transaction if one exists

// // //           console.log(`Inventory created for product: ${product.product_id}`);
// // //         } catch (error) {
// // //           console.error('Error creating inventory record:', error);
// // //           throw error; // Re-throw to fail the transaction if there is one
// // //         }
// // //       }
// // //     }


// // //   });
// // //   return Product;
// // // };

// 'use strict';
// const {
//   Model
// } = require('sequelize');
// module.exports = (sequelize, DataTypes) => {
//   class Product extends Model {
//     /**
//      * Helper method for defining associations.
//      * This method is not a part of Sequelize lifecycle.
//      * The `models/index` file will call this method automatically.
//      */
//     static associate(models) {
//       // Define associations
//       if (models.Category) this.belongsTo(models.Category, { foreignKey: 'category_id' });
//       if (models.Subcategory) this.belongsTo(models.Subcategory, { foreignKey: 'subcategory_id' });

//       // Check if models exist before setting up associations
//       if (models.Inventory) this.hasMany(models.Inventory, { foreignKey: 'product_id' });
//       if (models.SaleItems) this.hasMany(models.SaleItems, { foreignKey: 'product_id' });
//       if (models.EstimateItems) this.hasMany(models.EstimateItems, { foreignKey: 'product_id' });

//       // Self-referential for created_by/updated_by
//       if (models.EmployeeMaster) {
//         this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
//         this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
//       }
//     }
//   }
//   Product.init({
//     product_id: {
//       type: DataTypes.INTEGER,
//       primaryKey: true,
//       autoIncrement: true
//     },
//     product_code: {
//       type: DataTypes.STRING(100),
//       allowNull: false,
//       unique: true
//     },
//     hsn_code: {
//       type: DataTypes.STRING(100),
//       allowNull: true,
//       unique: true
//     },
//       huid: {
//       type: DataTypes.STRING(100),
//       allowNull: true,
//       unique: true
//     },
//     product_name: {
//       type: DataTypes.STRING(100),
//       allowNull: true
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
//     weight: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false
//     },
//      overall_weight: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: true
//     },
//     purity_percentage: {
//       type: DataTypes.DECIMAL(5, 3),
//       allowNull: false
//     },
//     fine_weight: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false
//     },
//     value_added: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false
//     },
//     stone_weight: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false,
//       defaultValue: 0
//     },
//     stone_charges: {
//       type: DataTypes.DECIMAL(10, 3),
//       allowNull: false,
//       defaultValue: 0
//     },
//     quantity: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       defaultValue: 1
//     },
//     product_images: {
//       type: DataTypes.TEXT('long'),
//       allowNull: true,
//       get() {
//         const rawValue = this.getDataValue('product_images');
//         return rawValue ? JSON.parse(rawValue) : [];
//       },
//       set(value) {
//         this.setDataValue('product_images', JSON.stringify(value));
//       }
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
//     is_Seconds: {
//       type: DataTypes.BOOLEAN,
//       defaultValue: false
//     },
//     is_deleted: {
//       type: DataTypes.BOOLEAN,
//       defaultValue: false
//     },
//     deleted_at: {
//       type: DataTypes.DATE,
//       allowNull: true
//     }
//   }, {
//     sequelize,
//     modelName: 'Product',
//     tableName: 'products',
//     timestamps: false,
//     paranoid: true,
//     hooks: {
//       // This hook runs after a product is created
//       afterCreate: async (product, options) => {
//         try {
//           // Get the Inventory model
//           const Inventory = sequelize.models.Inventory;
//           const EmployeeMaster = sequelize.models.EmployeeMaster;

//           let storeId = null;
//           if (product.created_by) {
//             const employee = await EmployeeMaster.findByPk(product.created_by);
//             if (employee && employee.store_id) {
//               storeId = employee.store_id;
//             }
//           }

//           // Determine inventory weight based on is_Seconds field
//           const inventoryWeight = product.is_Seconds ? product.overall_weight : null;

//           // Create inventory record
//           await Inventory.create({
//             store_id: storeId,
//             product_id: product.product_id,
//             overall_weight: inventoryWeight, // null if is_Seconds is false, actual weight if true
//             available_quantity: product.quantity,
//             reserved_quantity: 0,
//             created_by: product.created_by,
//             updated_by: product.updated_by
//           }, { transaction: options.transaction });

//           console.log(`Inventory created for product: ${product.product_id}, weight: ${inventoryWeight}`);
//         } catch (error) {
//           console.error('Error creating inventory record:', error);
//           throw error;
//         }
//       },

//       // This hook runs after a product is updated
//       afterUpdate: async (product, options) => {
//         try {
//           // Only update inventory if is_Seconds field was changed
//           if (product.changed('is_Seconds')) {
//             const Inventory = sequelize.models.Inventory;
            
//             // Determine new inventory weight based on updated is_Seconds field
//             const inventoryWeight = product.is_Seconds ? product.overall_weight : null;

//             // Update existing inventory record
//             await Inventory.update(
//               { 
//                 overall_weight: inventoryWeight,
//                 updated_by: product.updated_by 
//               },
//               { 
//                 where: { product_id: product.product_id },
//                 transaction: options.transaction 
//               }
//             );

//             console.log(`Inventory updated for product: ${product.product_id}, new weight: ${inventoryWeight}`);
//           }
//         } catch (error) {
//           console.error('Error updating inventory record:', error);
//           throw error;
//         }
//       }
//     }
//   });
//   return Product;
// };


'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define associations
      if (models.Category) this.belongsTo(models.Category, { foreignKey: 'category_id' });
      if (models.Subcategory) this.belongsTo(models.Subcategory, { foreignKey: 'subcategory_id' });

      // Check if models exist before setting up associations
      if (models.Inventory) this.hasMany(models.Inventory, { foreignKey: 'product_id' });
      if (models.SaleItems) this.hasMany(models.SaleItems, { foreignKey: 'product_id' });
      if (models.ProductStone) this.hasMany(models.ProductStone, { foreignKey: 'product_id', as: 'Stones' });
      if (models.ProductPiece) this.hasMany(models.ProductPiece, { foreignKey: 'product_id', as: 'Pieces' });
      if (models.EstimateItems) this.hasMany(models.EstimateItems, { foreignKey: 'product_id' });

      // Self-referential for created_by/updated_by
      if (models.EmployeeMaster) {
        this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
        this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
      }
    }
  }
  Product.init({
    product_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    product_code: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    hsn_code: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true
    },
      huid: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true
    },
    product_name: {
      type: DataTypes.STRING(100),
      allowNull: true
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
      allowNull: false,
      references: {
        model: 'subcategories',
        key: 'subcategory_id'
      }
    },
    weight: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false
    },
     overall_weight: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: true,
      set(value) {
        // Convert empty string to null or 0, depending on your business logic
        if (value === '' || value === null || value === undefined) {
          this.setDataValue('overall_weight', 0); // or null if you want to allow null
        } else {
          this.setDataValue('overall_weight', value);
        }
      }
    },
    purity_percentage: {
      type: DataTypes.DECIMAL(5, 3),
      allowNull: false
    },
    fine_weight: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false
    },
    value_added: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false
    },
    stone_weight: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false,
      defaultValue: 0
    },
    stone_charges: {
      type: DataTypes.DECIMAL(10, 3),
      allowNull: false,
      defaultValue: 0
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    product_images: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
      get() {
        const rawValue = this.getDataValue('product_images');
        return rawValue ? JSON.parse(rawValue) : [];
      },
      set(value) {
        this.setDataValue('product_images', JSON.stringify(value));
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
    is_Seconds: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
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
    modelName: 'Product',
    tableName: 'products',
    timestamps: false,
    paranoid: true,
    hooks: {
      // This hook runs after a product is created
      afterCreate: async (product, options) => {
        try {
          // Get the Inventory model
          const Inventory = sequelize.models.Inventory;
          const EmployeeMaster = sequelize.models.EmployeeMaster;

          let storeId = null;
          if (product.created_by) {
            const employee = await EmployeeMaster.findByPk(product.created_by);
            if (employee && employee.store_id) {
              storeId = employee.store_id;
            }
          }
          // Admins are not tied to a store: fall back to the product's store or the first store
          if (!storeId) storeId = product.store_id || null;
          if (!storeId && sequelize.models.Store) {
            const firstStore = await sequelize.models.Store.findOne({ order: [['store_id', 'ASC']], transaction: options.transaction });
            storeId = firstStore ? firstStore.store_id : null;
          }

          // Determine inventory weight based on is_Seconds field
          // Only save actual overall_weight if is_Seconds is truthy (1, true)
          // Save as 0 if is_Seconds is 0, false, null, or undefined (since overall_weight cannot be null in Inventory)
          // Also handle empty string cases
          const inventoryWeight = (product.is_Seconds === true || product.is_Seconds === 1) 
            ? (product.overall_weight === '' || product.overall_weight === null || product.overall_weight === undefined ? 0 : product.overall_weight)
            : 0;

          // Create inventory record
          await Inventory.create({
            store_id: storeId,
            product_id: product.product_id,
            overall_weight: inventoryWeight, // 0 if is_Seconds is falsy, actual weight if truthy
            available_quantity: product.quantity,
            reserved_quantity: 0,
            created_by: product.created_by,
            updated_by: product.updated_by
          }, { transaction: options.transaction });

          console.log(`Inventory created for product: ${product.product_id}, weight: ${inventoryWeight}`);
        } catch (error) {
          console.error('Error creating inventory record:', error);
          throw error;
        }
      },

      // This hook runs after a product is updated
      afterUpdate: async (product, options) => {
        try {
          // Only update inventory if is_Seconds field was changed
          if (product.changed('is_Seconds')) {
            const Inventory = sequelize.models.Inventory;
            
            // Determine new inventory weight based on updated is_Seconds field
            // Only save actual overall_weight if is_Seconds is truthy (1, true)
            // Save as 0 if is_Seconds is 0, false, null, or undefined (since overall_weight cannot be null in Inventory)
            // Also handle empty string cases
            const inventoryWeight = (product.is_Seconds === true || product.is_Seconds === 1) 
              ? (product.overall_weight === '' || product.overall_weight === null || product.overall_weight === undefined ? 0 : product.overall_weight)
              : 0;

            // Update existing inventory record
            await Inventory.update(
              { 
                overall_weight: inventoryWeight,
                updated_by: product.updated_by 
              },
              { 
                where: { product_id: product.product_id },
                transaction: options.transaction 
              }
            );

            console.log(`Inventory updated for product: ${product.product_id}, new weight: ${inventoryWeight}`);
          }
        } catch (error) {
          console.error('Error updating inventory record:', error);
          throw error;
        }
      }
    }
  });
  return Product;
};