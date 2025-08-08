module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Dealer
   * @property {number} id
   * @property {string} name
   * @property {string} contact
   * @property {string} phoneNumber
   * @property {string} address
   * @property {isActive} isActive
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const Dealer = sequelize.define(
    'Dealer',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      name: {
        type: DataTypes.STRING,
      },
      contact: {
        type: DataTypes.STRING,
      },
      phoneNumber: {
        type: DataTypes.STRING(10),
      },
      address: {
        type: DataTypes.STRING,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
      },
    },
    {
      tableName: 'dealers',
      freezeTableName: true, // ถ้าอยากให้ชื่อ table ตรงกับ model
      underscored: true, // ใช้ snake_case ใน column names เช่น created_at
      timestamps: true, // สร้าง createdAt, updatedAt อัตโนมัติ
      paranoid: false, // ปิด soft delete ถ้าไม่ต้องการ
    }
  );
  Dealer.associate = function () {
    // associations can be defined here
  };

  return Dealer;
};
