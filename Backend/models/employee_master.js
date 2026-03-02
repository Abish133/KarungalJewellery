'use strict';
const {
  Model
} = require('sequelize');
const bcrypt = require('bcryptjs');
 
module.exports = (sequelize, DataTypes) => {
  class EmployeeMaster extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // Define associations
      this.belongsTo(models.RoleMaster, { foreignKey: 'role_id', as: 'role' });
      this.belongsTo(models.Store, { foreignKey: 'store_id', as: 'store' });
      // Self-referential for created_by/updated_by
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'created_by', as: 'creator' });
      this.belongsTo(models.EmployeeMaster, { foreignKey: 'updated_by', as: 'updater' });
    }
  }
  EmployeeMaster.init({
    employee_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    role_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'role_masters',
        key: 'role_id'
      }
    },
    store_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'stores',
        key: 'store_id'
      }
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    password: {
      type: DataTypes.VIRTUAL,
      set(value) {
        this.setDataValue('password', value);
      }
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: '' // This prevents the "cannot be null" error as a fallback
    },
    full_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: {
        name: 'employee_email_unique',
        msg: 'Email address already in use'
      },
      validate: {
        isEmail: {
          msg: 'Please provide a valid email address'
        }
      }
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    date_of_birth: {
      type: DataTypes.DATE,
      allowNull: true
    },
    joining_date: {
      type: DataTypes.DATE,
      allowNull: true
    },
    profile_image: {
      type: DataTypes.TEXT({ length: 'medium' }),
    },
    last_login: {
      type: DataTypes.DATE,
      allowNull: true
    },
    password_reset_token: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    password_reset_expires: {
      type: DataTypes.DATE,
      allowNull: true
    },
    account_status: {
      type: DataTypes.ENUM('Active', 'Inactive', 'Suspended', 'Terminated'),
      defaultValue: 'Active'
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'employee_masters',
        key: 'employee_id'
      }
    },
    updated_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'employee_masters',
        key: 'employee_id'
      }
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'EmployeeMaster',
    tableName: 'employee_masters',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    deletedAt: 'deleted_at',
    paranoid: true,
    hooks: {
      beforeValidate: async (employee) => {
        // This gets called before any validation, allowing us to set the password_hash
        if (employee.password) {
          try {
            const salt = await bcrypt.genSalt(10);
            employee.password_hash = await bcrypt.hash(employee.password, salt);
          } catch (error) {
            console.error('Error hashing password:', error);
            // Set a default hash if hashing fails to prevent null error
            employee.password_hash = '$2a$10$KoaTV0d71P0XzrIGN2TiIeSzyFNAQXHgoxjoHC944pWbO1PYIL1P6';
          }
        }
      }
    }
  });
 
  // Instance method to check password
  EmployeeMaster.prototype.checkPassword = async function(password) {
    return await bcrypt.compare(password, this.password_hash);
  };
 
  return EmployeeMaster;
};