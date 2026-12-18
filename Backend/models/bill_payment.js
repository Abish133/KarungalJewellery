'use strict';
const { Model } = require('sequelize');

/** One row per payment mode used on a bill (lets a "Mixed" bill record its split). */
module.exports = (sequelize, DataTypes) => {
  class BillPayment extends Model {}

  BillPayment.init({
    payment_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    reference_type: { type: DataTypes.ENUM('Sale', 'Estimate'), allowNull: false },
    reference_id: { type: DataTypes.INTEGER, allowNull: false },
    store_id: { type: DataTypes.INTEGER, allowNull: true },
    payment_mode: {
      type: DataTypes.ENUM('Cash', 'UPI', 'Card', 'Bank Transfer', 'Cheque'),
      allowNull: false,
    },
    amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    reference_no: { type: DataTypes.STRING(100), allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
  }, {
    sequelize,
    modelName: 'BillPayment',
    tableName: 'bill_payments',
    timestamps: false,
  });

  return BillPayment;
};
