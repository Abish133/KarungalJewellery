'use strict';
const { Model } = require('sequelize');

/** One physical piece of a product, with its own barcode, weight and HUID. */
module.exports = (sequelize, DataTypes) => {
  class ProductPiece extends Model {
    static associate(models) {
      this.belongsTo(models.Product, { foreignKey: 'product_id' });
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
    }
  }
  const grams = () => ({ type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 0 });
  ProductPiece.init({
    piece_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    tag_code: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
    store_id: { type: DataTypes.INTEGER, allowNull: true },
    gross_weight: grams(),
    stone_weight: grams(),
    net_weight: grams(),
    huid: { type: DataTypes.STRING(10), allowNull: true },
    status: { type: DataTypes.ENUM('In Stock', 'Sold', 'Removed'), allowNull: false, defaultValue: 'In Stock' },
    sale_id: { type: DataTypes.INTEGER, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'ProductPiece', tableName: 'product_pieces', timestamps: false });
  return ProductPiece;
};
