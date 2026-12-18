'use strict';
const { Model } = require('sequelize');

/** A piece pledged against a gold loan. */
module.exports = (sequelize, DataTypes) => {
  class GirviItem extends Model {
    static associate(models) {
      this.belongsTo(models.GirviLoan, { foreignKey: 'loan_id' });
      this.belongsTo(models.Category, { foreignKey: 'category_id' });
    }
  }
  const grams = () => ({ type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 0 });
  GirviItem.init({
    item_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    loan_id: { type: DataTypes.INTEGER, allowNull: false },
    description: { type: DataTypes.STRING(255), allowNull: false },
    category_id: { type: DataTypes.INTEGER, allowNull: true },
    quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    gross_weight: grams(),
    stone_weight: grams(),
    net_weight: grams(),
    purity_percentage: { type: DataTypes.DECIMAL(6, 3), allowNull: false, defaultValue: 0 },
    fine_weight: grams(),
    value: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    huid: { type: DataTypes.STRING(10), allowNull: true },
  }, { sequelize, modelName: 'GirviItem', tableName: 'girvi_items', timestamps: false });
  return GirviItem;
};
