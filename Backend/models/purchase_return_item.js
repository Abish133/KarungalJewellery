'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class PurchaseReturnItem extends Model {
    static associate(models) {
      this.belongsTo(models.PurchaseReturn, { foreignKey: 'return_id' });
    }
  }
  const money = () => ({ type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 });
  PurchaseReturnItem.init({
    return_item_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    return_id: { type: DataTypes.INTEGER, allowNull: false },
    purchase_item_id: { type: DataTypes.INTEGER, allowNull: false },
    product_id: { type: DataTypes.INTEGER, allowNull: true },
    description: { type: DataTypes.STRING(255), allowNull: true },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    weight: { type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 0 },
    taxable_amount: money(),
    gst_amount: money(),
    amount: money(),
  }, { sequelize, modelName: 'PurchaseReturnItem', tableName: 'purchase_return_items', timestamps: false });
  return PurchaseReturnItem;
};
