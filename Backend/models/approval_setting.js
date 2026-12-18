'use strict';
const { Model } = require('sequelize');

/** Per-store limits above which a bill needs a manager's approval. */
module.exports = (sequelize, DataTypes) => {
  class ApprovalSetting extends Model {}
  ApprovalSetting.init({
    setting_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    store_id: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    enabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    max_discount_percent: { type: DataTypes.DECIMAL(6, 2), allowNull: false, defaultValue: 5 },
    max_rate_drop_percent: { type: DataTypes.DECIMAL(6, 2), allowNull: false, defaultValue: 2 },
    updated_by: { type: DataTypes.INTEGER, allowNull: true },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'ApprovalSetting', tableName: 'approval_settings', timestamps: false });
  return ApprovalSetting;
};
