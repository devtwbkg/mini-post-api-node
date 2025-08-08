module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} BlackList
   * @property {string} id
   * @property {string} customerId
   * @property {string} dealerId
   * @property {string} name
   * @property {string} remark
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const BlackList = sequelize.define(
    'BlackList',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      customerId: {
        type: DataTypes.STRING,
      },
      dealerId: {
        type: DataTypes.STRING,
      },
      name: {
        type: DataTypes.STRING,
      },
      remark: {
        type: DataTypes.TEXT,
      },
    },
    {
      tableName: 'black_lists',
      freezeTableName: true, // ถ้าอยากให้ชื่อ table ตรงกับ model
      underscored: true, // ใช้ snake_case ใน column names เช่น created_at
      timestamps: true, // สร้าง createdAt, updatedAt อัตโนมัติ
      paranoid: false, // ปิด soft delete ถ้าไม่ต้องการ
    }
  );
  BlackList.associate = function () {
    // associations can be defined here
  };

  return BlackList;
};
