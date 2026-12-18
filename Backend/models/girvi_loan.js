'use strict';
const { Model } = require('sequelize');

/** A gold loan (girvi) against pledged jewellery: terms and running balance. */
module.exports = (sequelize, DataTypes) => {
  class GirviLoan extends Model {
    static associate(models) {
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.hasMany(models.GirviItem, { foreignKey: 'loan_id', as: 'Items' });
      this.hasMany(models.GirviPayment, { foreignKey: 'loan_id', as: 'Payments' });
    }
  }
  const grams = () => ({ type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 0 });
  const money = () => ({ type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 });
  GirviLoan.init({
    loan_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    loan_number: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    loan_date: { type: DataTypes.DATEONLY, allowNull: false },
    due_date: { type: DataTypes.DATEONLY, allowNull: false },
    principal: money(),
    principal_outstanding: money(),
    interest_rate: { type: DataTypes.DECIMAL(6, 3), allowNull: false },
    min_months: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    interest_from: { type: DataTypes.DATEONLY, allowNull: false },
    interest_carry: money(),
    interest_paid: money(),
    gold_rate: money(),
    appraised_value: money(),
    gross_weight: grams(),
    net_weight: grams(),
    fine_weight: grams(),
    status: { type: DataTypes.ENUM('Active', 'Closed', 'Auctioned'), allowNull: false, defaultValue: 'Active' },
    closed_at: { type: DataTypes.DATE, allowNull: true },
    auction_amount: money(),
    notes: { type: DataTypes.TEXT, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'GirviLoan', tableName: 'girvi_loans', timestamps: false });
  return GirviLoan;
};
