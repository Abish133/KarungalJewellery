'use strict';
const { Model } = require('sequelize');

/** One change made through the API: who, what, when. Written by middleware/audit.js. */
module.exports = (sequelize, DataTypes) => {
  class AuditLog extends Model {}
  AuditLog.init({
    log_id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: true },
    user_name: { type: DataTypes.STRING(120), allowNull: true },
    method: { type: DataTypes.STRING(8), allowNull: false },
    path: { type: DataTypes.STRING(255), allowNull: false },
    entity: { type: DataTypes.STRING(60), allowNull: true },
    entity_id: { type: DataTypes.STRING(40), allowNull: true },
    action: { type: DataTypes.STRING(30), allowNull: true },
    status_code: { type: DataTypes.INTEGER, allowNull: true },
    ip: { type: DataTypes.STRING(64), allowNull: true },
    details: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'AuditLog', tableName: 'audit_logs', timestamps: false });
  return AuditLog;
};
