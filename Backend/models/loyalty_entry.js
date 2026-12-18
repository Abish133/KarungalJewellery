'use strict';
const { Model } = require('sequelize');

/** Points earned (+) or used / reversed (−) by a customer. */
module.exports = (sequelize, DataTypes) => {
  class LoyaltyEntry extends Model {
    static associate(models) {
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
    }
  }
  LoyaltyEntry.init({
    entry_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    points: { type: DataTypes.INTEGER, allowNull: false },
    reason: { type: DataTypes.STRING(100), allowNull: false },
    reference_type: { type: DataTypes.STRING(20), allowNull: true },
    reference_id: { type: DataTypes.INTEGER, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'LoyaltyEntry', tableName: 'loyalty_entries', timestamps: false });
  return LoyaltyEntry;
};
