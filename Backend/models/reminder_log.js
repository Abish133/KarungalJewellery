'use strict';
const { Model } = require('sequelize');

/** A reminder to a customer (dues, scheme instalment, loan, order ready, wishes), sent once per period. */
module.exports = (sequelize, DataTypes) => {
  class ReminderLog extends Model {
    static associate(models) {
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
    }
  }
  ReminderLog.init({
    log_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    customer_id: { type: DataTypes.INTEGER, allowNull: true },
    kind: { type: DataTypes.STRING(30), allowNull: false },
    ref_type: { type: DataTypes.STRING(30), allowNull: false },
    ref_id: { type: DataTypes.INTEGER, allowNull: false },
    period_key: { type: DataTypes.STRING(20), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    message: { type: DataTypes.TEXT, allowNull: false },
    channel: { type: DataTypes.STRING(20), allowNull: true },
    status: { type: DataTypes.ENUM('Pending', 'Sent', 'Failed', 'Skipped'), allowNull: false, defaultValue: 'Pending' },
    error: { type: DataTypes.STRING(500), allowNull: true },
    sent_at: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'ReminderLog', tableName: 'reminder_logs', timestamps: false });
  return ReminderLog;
};
