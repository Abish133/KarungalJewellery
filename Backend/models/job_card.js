'use strict';
const { Model } = require('sequelize');

const json = (field) => ({
  get() {
    const raw = this.getDataValue(field);
    try { return raw ? JSON.parse(raw) : []; } catch { return []; }
  },
  set(v) { this.setDataValue(field, v ? JSON.stringify(v) : null); },
});

/** A customer order or repair, tracked from intake through the karigar to delivery. */
module.exports = (sequelize, DataTypes) => {
  class JobCard extends Model {
    static associate(models) {
      this.belongsTo(models.Customer, { foreignKey: 'customer_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.belongsTo(models.Karigar, { foreignKey: 'karigar_id' });
      this.belongsTo(models.Category, { foreignKey: 'category_id' });
    }
  }
  // Fresh object per column: Sequelize mutates attribute definitions, so they must not be shared
  const grams = () => ({ type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 0 });
  const money = () => ({ type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 });
  JobCard.init({
    job_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    job_number: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    job_type: { type: DataTypes.ENUM('Order', 'Repair'), allowNull: false },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    customer_id: { type: DataTypes.INTEGER, allowNull: false },
    karigar_id: { type: DataTypes.INTEGER, allowNull: true },
    category_id: { type: DataTypes.INTEGER, allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: false },
    design_ref: { type: DataTypes.STRING(255), allowNull: true },
    purity: { type: DataTypes.STRING(20), allowNull: true },
    approx_weight: grams(),
    customer_metal_weight: grams(),
    issued_weight: grams(),
    received_weight: grams(),
    estimated_amount: money(),
    advance_amount: money(),
    advance_mode: { type: DataTypes.STRING(20), allowNull: true },
    labour_charge: money(),
    final_amount: money(),
    due_date: { type: DataTypes.DATEONLY, allowNull: true },
    status: {
      type: DataTypes.ENUM('Received', 'With Karigar', 'Ready', 'Delivered', 'Cancelled'),
      allowNull: false,
      defaultValue: 'Received',
    },
    delivered_at: { type: DataTypes.DATE, allowNull: true },
    history: { type: DataTypes.TEXT, allowNull: true, ...json('history') },
    notes: { type: DataTypes.TEXT, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'JobCard', tableName: 'job_cards', timestamps: false });
  return JobCard;
};
