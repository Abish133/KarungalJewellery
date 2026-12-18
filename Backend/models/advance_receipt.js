'use strict';
const { Model } = require('sequelize');

/** Money a customer pays in advance (order booking / rate booking), later adjusted against a bill or refunded. */
module.exports = (sequelize, DataTypes) => {
  class AdvanceReceipt extends Model {
    static associate(models) {
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.belongsTo(models.Category, { foreignKey: 'category_id' });
    }
  }
  AdvanceReceipt.init({
    receipt_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    receipt_number: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    receipt_date: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    payment_mode: { type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'), allowNull: false },
    reference_no: { type: DataTypes.STRING(100), allowNull: true },
    category_id: { type: DataTypes.INTEGER, allowNull: true },
    booked_rate: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    purpose: { type: DataTypes.STRING(200), allowNull: true },
    status: { type: DataTypes.ENUM('Open', 'Adjusted', 'Refunded'), allowNull: false, defaultValue: 'Open' },
    adjusted_sale_id: { type: DataTypes.INTEGER, allowNull: true },
    closed_at: { type: DataTypes.DATE, allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'AdvanceReceipt', tableName: 'advance_receipts', timestamps: false });
  return AdvanceReceipt;
};
