'use strict';
const { Model } = require('sequelize');

/** One instalment paid into a savings scheme. */
module.exports = (sequelize, DataTypes) => {
  class SchemePayment extends Model {
    static associate(models) {
      this.belongsTo(models.SchemeMember, { foreignKey: 'member_id' });
    }
  }
  SchemePayment.init({
    payment_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    receipt_number: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    member_id: { type: DataTypes.INTEGER, allowNull: false },
    paid_on: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    payment_mode: { type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'), allowNull: false },
    reference_no: { type: DataTypes.STRING(100), allowNull: true },
    gold_rate: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    weight_credited: { type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 0 },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'SchemePayment', tableName: 'scheme_payments', timestamps: false });
  return SchemePayment;
};
