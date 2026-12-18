'use strict';
const { Model } = require('sequelize');

/** Pieces sent from one store to another; stock leaves on dispatch and arrives on receipt. */
module.exports = (sequelize, DataTypes) => {
  class StockTransfer extends Model {
    static associate(models) {
      this.belongsTo(models.Store, { foreignKey: 'from_store_id', as: 'fromStore' });
      this.belongsTo(models.Store, { foreignKey: 'to_store_id', as: 'toStore' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'sender' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'received_by', as: 'receiver' });
    }
  }
  StockTransfer.init({
    transfer_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    transfer_number: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    from_store_id: { type: DataTypes.INTEGER, allowNull: false },
    to_store_id: { type: DataTypes.INTEGER, allowNull: false },
    status: { type: DataTypes.ENUM('In Transit', 'Received', 'Cancelled'), allowNull: false, defaultValue: 'In Transit' },
    items: {
      type: DataTypes.TEXT('long'),
      allowNull: false,
      get() {
        const raw = this.getDataValue('items');
        try { return raw ? JSON.parse(raw) : []; } catch { return []; }
      },
      set(v) { this.setDataValue('items', JSON.stringify(v || [])); },
    },
    total_pieces: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    total_weight: { type: DataTypes.DECIMAL(12, 3), allowNull: false, defaultValue: 0 },
    notes: { type: DataTypes.TEXT, allowNull: true },
    sent_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    received_at: { type: DataTypes.DATE, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    received_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'StockTransfer', tableName: 'stock_transfers', timestamps: false });
  return StockTransfer;
};
