'use strict';
const { Model } = require('sequelize');

/** Money on a gold loan: paid out (Loan, Top-up) or received (Payment, Closure, Auction). */
module.exports = (sequelize, DataTypes) => {
  class GirviPayment extends Model {
    static associate(models) {
      this.belongsTo(models.GirviLoan, { foreignKey: 'loan_id' });
    }
  }
  const money = () => ({ type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 });
  GirviPayment.init({
    payment_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    loan_id: { type: DataTypes.INTEGER, allowNull: false },
    store_id: { type: DataTypes.INTEGER, allowNull: true },
    payment_date: { type: DataTypes.DATE, allowNull: false },
    type: { type: DataTypes.ENUM('Loan', 'Top-up', 'Payment', 'Closure', 'Auction'), allowNull: false },
    amount: money(),
    interest_amount: money(),
    principal_amount: money(),
    payment_mode: { type: DataTypes.STRING(30), allowNull: true },
    payment_reference: { type: DataTypes.STRING(60), allowNull: true },
    notes: { type: DataTypes.STRING(500), allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'GirviPayment', tableName: 'girvi_payments', timestamps: false });
  return GirviPayment;
};
