'use strict';
const { Model } = require('sequelize');

/** A goldsmith / craftsman the shop sends orders and repairs to. */
module.exports = (sequelize, DataTypes) => {
  class Karigar extends Model {
    static associate(models) {
      this.hasMany(models.JobCard, { foreignKey: 'karigar_id' });
    }
  }
  Karigar.init({
    karigar_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    specialty: { type: DataTypes.STRING(100), allowNull: true },
    address: { type: DataTypes.TEXT, allowNull: true },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { sequelize, modelName: 'Karigar', tableName: 'karigars', timestamps: false });
  return Karigar;
};
