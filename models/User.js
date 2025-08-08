const crypto = require('crypto');

const encrypt = (data, encryptionHash) =>
  crypto.pbkdf2Sync(data, encryptionHash, 1, 128, 'sha1').toString('base64');

module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} User
   * @property {number} id
   * @property {string} username
   * @property {boolean} isActive
   * @property {string} createdAt - ISO Date
   * @property {string} updatedAt - ISO Date
   */
  const User = sequelize.define(
    'User',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      username: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      refreshToken: {
        type: DataTypes.STRING,
        unique: true,
      },
      encryptionHash: {
        type: DataTypes.STRING,
      },
      encryptedPassword: {
        type: DataTypes.STRING,
      },
      resetPasswordToken: {
        type: DataTypes.STRING,
      },
      password: {
        type: DataTypes.VIRTUAL,
        set(password) {
          const encryptionHash = crypto.randomBytes(128).toString('base64');
          this.setDataValue('password', password);
          this.setDataValue('encryptionHash', encryptionHash);
          this.setDataValue(
            'encryptedPassword',
            encrypt(password, encryptionHash)
          );
        },
      },
    },
    {
      tableName: 'users', // ตั้งชื่อตารางเป็น snake_case ตรงนี้
      freezeTableName: true, // ป้องกัน sequelize แปลงชื่อตารางเป็นพหูพจน์
      underscored: true, // สั่งให้คอลัมน์ในฐานข้อมูลใช้ snake_case เช่น created_at, updated_at
      timestamps: true, // ให้ Sequelize สร้างและจัดการ createdAt, updatedAt อัตโนมัติ
    }
  );
  User.associate = function () {
    // associations can be defined here
  };

  User.prototype.toJSON = function () {
    const values = { ...this.get() };

    delete values.password;
    delete values.encryptionHash;
    delete values.encryptedPassword;
    delete values.refreshToken;
    return values;
  };

  User.prototype.isEqualPassword = function (password) {
    return encrypt(password, this.encryptionHash) === this.encryptedPassword;
  };

  return User;
};
