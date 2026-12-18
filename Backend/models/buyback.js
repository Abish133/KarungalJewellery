'use strict';
const { Model } = require('sequelize');

/** Jewellery the shop sold earlier, bought back from the customer at today's rate less a deduction. */
module.exports = (sequelize, DataTypes) => {
  class Buyback extends Model {
    static associate(models) {
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.belongsTo(models.Sale, { foreignKey: 'sale_id' });
    }
  }
  const grams = () => ({ type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 0 });
  const money = () => ({ type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 });
  Buyback.init({
    buyback_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    buyback_number: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    sale_id: { type: DataTypes.INTEGER, allowNull: true },
    sale_item_id: { type: DataTypes.INTEGER, allowNull: true },
    product_id: { type: DataTypes.INTEGER, allowNull: true },
    description: { type: DataTypes.STRING(255), allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    gross_weight: grams(),
    purity_percentage: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
    fine_weight: grams(),
    rate_per_gram: money(),
    deduction_percent: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0 },
    stone_value: money(),
    amount: money(),
    original_price: money(),
    payment_mode: { type: DataTypes.STRING(20), allowNull: false },
    payment_reference: { type: DataTypes.STRING(60), allowNull: true },
    disposition: { type: DataTypes.ENUM('Back to stock', 'Old gold'), allowNull: false },
    notes: { type: DataTypes.TEXT, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'Buyback', tableName: 'buybacks', timestamps: false });
  return Buyback;
};
