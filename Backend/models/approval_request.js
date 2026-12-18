'use strict';
const { Model } = require('sequelize');

/** A salesperson's request to give a bigger discount or a lower rate, and the decision. */
module.exports = (sequelize, DataTypes) => {
  class ApprovalRequest extends Model {
    static associate(models) {
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
    }
  }
  ApprovalRequest.init({
    request_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    kind: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Sale' },
    customer_id: { type: DataTypes.INTEGER, allowNull: true },
    requested_by: { type: DataTypes.INTEGER, allowNull: true },
    discount_percent: { type: DataTypes.DECIMAL(6, 2), allowNull: false, defaultValue: 0 },
    discount_amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    rate_drop_percent: { type: DataTypes.DECIMAL(6, 2), allowNull: false, defaultValue: 0 },
    bill_amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    details: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() { try { return JSON.parse(this.getDataValue('details') || 'null'); } catch { return null; } },
      set(v) { this.setDataValue('details', v == null ? null : JSON.stringify(v)); },
    },
    reason: { type: DataTypes.STRING(500), allowNull: true },
    status: { type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'), allowNull: false, defaultValue: 'Pending' },
    decided_by: { type: DataTypes.INTEGER, allowNull: true },
    decided_at: { type: DataTypes.DATE, allowNull: true },
    decision_note: { type: DataTypes.STRING(500), allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'ApprovalRequest', tableName: 'approval_requests', timestamps: false });
  return ApprovalRequest;
};
