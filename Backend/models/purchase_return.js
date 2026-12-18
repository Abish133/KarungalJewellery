'use strict';
const { Model } = require('sequelize');

/** Goods sent back to a vendor; the debit note reduces what we owe them. */
module.exports = (sequelize, DataTypes) => {
  class PurchaseReturn extends Model {
    static associate(models) {
      this.belongsTo(models.Purchase, { foreignKey: 'purchase_id' });
      this.belongsTo(models.Vendor, { foreignKey: 'vendor_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.hasMany(models.PurchaseReturnItem, { foreignKey: 'return_id', as: 'Items' });
    }
  }
  const money = () => ({ type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 });
  PurchaseReturn.init({
    return_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    debit_note_number: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    purchase_id: { type: DataTypes.INTEGER, allowNull: false },
    vendor_id: { type: DataTypes.INTEGER, allowNull: true },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    return_date: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    reason: { type: DataTypes.STRING(255), allowNull: true },
    taxable_amount: money(),
    gst_amount: money(),
    total_amount: money(),
    adjusted_amount: money(),
    refund_due: money(),
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'PurchaseReturn', tableName: 'purchase_returns', timestamps: false });
  return PurchaseReturn;
};
