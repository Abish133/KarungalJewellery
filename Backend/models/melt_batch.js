'use strict';
const { Model } = require('sequelize');

/** Old gold sent for melting / refining, and the fine gold that came back. */
module.exports = (sequelize, DataTypes) => {
  class MeltBatch extends Model {
    static associate(models) {
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.belongsTo(models.Karigar, { foreignKey: 'karigar_id' });
      this.hasMany(models.ExchangeProduct, { foreignKey: 'melt_batch_id', as: 'Items' });
    }
  }
  const grams = () => ({ type: DataTypes.DECIMAL(10, 3), allowNull: false, defaultValue: 0 });
  MeltBatch.init({
    batch_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    batch_number: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    refiner_name: { type: DataTypes.STRING(120), allowNull: true },
    karigar_id: { type: DataTypes.INTEGER, allowNull: true },
    status: { type: DataTypes.ENUM('Sent', 'Received'), allowNull: false, defaultValue: 'Sent' },
    sent_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    gross_weight: grams(),
    expected_fine_weight: grams(),
    received_at: { type: DataTypes.DATE, allowNull: true },
    received_fine_weight: grams(),
    received_purity: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    charges: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    loss_weight: grams(),
    notes: { type: DataTypes.TEXT, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'MeltBatch', tableName: 'melt_batches', timestamps: false });
  return MeltBatch;
};
