'use strict';
const { Model } = require('sequelize');

/** A customer's enrolment in a savings scheme. */
module.exports = (sequelize, DataTypes) => {
  class SchemeMember extends Model {
    static associate(models) {
      this.belongsTo(models.SavingsScheme, { foreignKey: 'scheme_id' });
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.hasMany(models.SchemePayment, { foreignKey: 'member_id', as: 'Payments' });
    }
  }
  SchemeMember.init({
    member_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    member_number: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    scheme_id: { type: DataTypes.INTEGER, allowNull: false },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    start_date: { type: DataTypes.DATEONLY, allowNull: false },
    installment_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    status: { type: DataTypes.ENUM('Active', 'Matured', 'Redeemed', 'Closed'), allowNull: false, defaultValue: 'Active' },
    redeemed_sale_id: { type: DataTypes.INTEGER, allowNull: true },
    redeemed_at: { type: DataTypes.DATE, allowNull: true },
    redeemed_value: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'SchemeMember', tableName: 'scheme_members', timestamps: false });
  return SchemeMember;
};
