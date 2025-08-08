module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} ProductLog
   * @property {number} id
   * @property {string} productId
   * @property {integer} qty
   * @property {number} costPrice
   * @property {string} actionType
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const ProductLog = sequelize.define(
    'ProductLog',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      qty: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      costPrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      actionType: {
        type: DataTypes.STRING,
      },
    },
    {
      tableName: 'product_logs',
      freezeTableName: true, // ถ้าอยากให้ชื่อ table ตรงกับ model
      underscored: true, // ใช้ snake_case ใน column names เช่น created_at
      timestamps: true, // สร้าง createdAt, updatedAt อัตโนมัติ
      paranoid: false, // ปิด soft delete ถ้าไม่ต้องการ
    }
  );
  ProductLog.associate = function () {
    // associations can be defined here
  };

  return ProductLog;
};
