'use strict';
const { Model } = require('sequelize');

/** A diamond or gemstone set in a product, with grading and certificate details. */
module.exports = (sequelize, DataTypes) => {
  class ProductStone extends Model {
    static associate(models) {
      this.belongsTo(models.Product, { foreignKey: 'product_id' });
    }
  }
  const money = () => ({ type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 });
  ProductStone.init({
    stone_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
    stone_type: { type: DataTypes.STRING(40), allowNull: false },
    shape: { type: DataTypes.STRING(30), allowNull: true },
    pieces: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    carat_weight: { type: DataTypes.DECIMAL(8, 3), allowNull: false, defaultValue: 0 },
    color: { type: DataTypes.STRING(20), allowNull: true },
    clarity: { type: DataTypes.STRING(20), allowNull: true },
    cut: { type: DataTypes.STRING(20), allowNull: true },
    certificate_lab: { type: DataTypes.STRING(30), allowNull: true },
    certificate_no: { type: DataTypes.STRING(60), allowNull: true },
    rate_per_carat: money(),
    value: money(),
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'ProductStone', tableName: 'product_stones', timestamps: false });
  return ProductStone;
};
