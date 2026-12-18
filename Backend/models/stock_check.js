'use strict';
const { Model } = require('sequelize');

/** One physical stock verification: what the books said vs. what was scanned. */
module.exports = (sequelize, DataTypes) => {
  class StockCheck extends Model {
    static associate(models) {
      this.belongsTo(models.Store, { foreignKey: 'store_id' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'checker' });
    }
  }
  StockCheck.init({
    check_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    checked_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    expected_pieces: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    counted_pieces: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    short_pieces: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    extra_pieces: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    details: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
      get() {
        const raw = this.getDataValue('details');
        try { return raw ? JSON.parse(raw) : []; } catch { return []; }
      },
      set(v) { this.setDataValue('details', v ? JSON.stringify(v) : null); },
    },
    notes: { type: DataTypes.TEXT, allowNull: true },
    created_by: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'StockCheck', tableName: 'stock_checks', timestamps: false });
  return StockCheck;
};
