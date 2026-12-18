'use strict';
const { Model } = require('sequelize');

/** A sales return. Its number doubles as the credit note number. */
module.exports = (sequelize, DataTypes) => {
  class SaleReturn extends Model {
    static associate(models) {
      this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.hasMany(models.SaleReturnItem, { foreignKey: 'return_id', as: 'Items' });
    }
  }
  SaleReturn.init({
    return_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    credit_note_number: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    sale_id: { type: DataTypes.INTEGER, allowNull: false },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    return_date: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    reason: { type: DataTypes.TEXT, allowNull: true },
    taxable_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    gst_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    total_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    refund_mode: {
      type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque', 'Credit Note'),
      allowNull: false,
      defaultValue: 'Cash',
    },
    refund_reference: { type: DataTypes.STRING(100), allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'SaleReturn', tableName: 'sale_returns', timestamps: false });
  return SaleReturn;
};
