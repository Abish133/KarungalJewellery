'use strict';
const { Model } = require('sequelize');

/** A gold savings plan: pay a fixed amount every month, get a bonus at maturity. */
module.exports = (sequelize, DataTypes) => {
  class SavingsScheme extends Model {
    static associate(models) {
      this.hasMany(models.SchemeMember, { foreignKey: 'scheme_id' });
    }
  }
  SavingsScheme.init({
    scheme_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    duration_months: { type: DataTypes.INTEGER, allowNull: false },
    installment_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
    bonus_type: { type: DataTypes.ENUM('Installments', 'Percent', 'None'), allowNull: false, defaultValue: 'Installments' },
    bonus_value: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 1 },
    accumulate_weight: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    terms: { type: DataTypes.TEXT, allowNull: true },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'SavingsScheme', tableName: 'savings_schemes', timestamps: false });
  return SavingsScheme;
};
