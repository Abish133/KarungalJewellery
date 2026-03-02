const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class LoginStatus extends Model {
    static associate(models) {
      // Define association with EmployeeMaster
      LoginStatus.belongsTo(models.EmployeeMaster, {
        foreignKey: 'employee_id',
        as: 'employee'
      });
    }
  }

  LoginStatus.init({
    login_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    employee_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'employee_masters',
        key: 'employee_id'
      }
    },
    login_time: {
      type: DataTypes.TIME,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    login_date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'LoginStatus',
    tableName: 'login_status',
    timestamps: false
  });

  return LoginStatus;
}; 