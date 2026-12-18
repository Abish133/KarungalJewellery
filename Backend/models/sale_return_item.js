'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class SaleReturnItem extends Model {
    static associate(models) {
      this.belongsTo(models.SaleReturn, { foreignKey: 'return_id' });
      this.belongsTo(models.Product, { foreignKey: 'product_id' });
    }
  }
  SaleReturnItem.init({
    return_item_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    return_id: { type: DataTypes.INTEGER, allowNull: false },
    sale_item_id: { type: DataTypes.INTEGER, allowNull: false },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    weight: { type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 0 },
    gst_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'SaleReturnItem', tableName: 'sale_return_items', timestamps: false });
  return SaleReturnItem;
};
