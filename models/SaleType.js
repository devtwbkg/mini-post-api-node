module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} SaleType
   * @property {number} id
   * @property {string} name
   * @property {boolean} isActive
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const SaleType = sequelize.define(
    'SaleType',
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
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'sale_types',
      freezeTableName: true, // ถ้าอยากให้ชื่อ table ตรงกับ model
      underscored: true, // ใช้ snake_case ใน column names เช่น created_at
      timestamps: true, // สร้าง createdAt, updatedAt อัตโนมัติ
      paranoid: false, // ปิด soft delete ถ้าไม่ต้องการ
    }
  );
  SaleType.associate = function () {
    // associations can be defined here
  };

  return SaleType;
};
