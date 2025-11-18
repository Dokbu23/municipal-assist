// models/userModel.js
import { DataTypes } from "sequelize";
import { sequelize } from "./db.js";

export const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

    // login
    username: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: false },

    // identity
    firstName: { type: DataTypes.STRING(100), allowNull: false },
    middleName: { type: DataTypes.STRING(100), allowNull: true },
    lastName: { type: DataTypes.STRING(100), allowNull: false },
    sex: { type: DataTypes.ENUM("Male", "Female"), allowNull: false },
    dob: { type: DataTypes.DATEONLY, allowNull: false },

    // residency
    address: { type: DataTypes.STRING(255), allowNull: false },
    purok: { type: DataTypes.STRING(100), allowNull: false },
    civilStatus: {
      type: DataTypes.ENUM("Single", "Married", "Widowed", "Separated"),
      allowNull: false,
    },

    // contact
    contactNo: { type: DataTypes.STRING(32), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: true, validate: { isEmail: true } },

    // roles & status
    role: {
      type: DataTypes.ENUM("resident", "staff", "secretary", "captain", "admin"),
      allowNull: false,
      defaultValue: "resident",
    },
    status: {
      type: DataTypes.ENUM("pending", "active", "rejected"),
      allowNull: false,
      defaultValue: "pending",
    },
      
  },
  { tableName: "users", timestamps: true }
);
