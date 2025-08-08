module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Unit
   * @property {number} id
   * @property {string} name
   * @property {integer} qty
   * @property {boolean} isActive
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const Unit = sequelize.define(
    'Unit',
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
      qty: {
        type: DataTypes.INTEGER,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'units',
      freezeTableName: true, // ถ้าอยากให้ชื่อ table ตรงกับ model
      underscored: true, // ใช้ snake_case ใน column names เช่น created_at
      timestamps: true, // สร้าง createdAt, updatedAt อัตโนมัติ
      paranoid: false, // ปิด soft delete ถ้าไม่ต้องการ
    }
  );
  Unit.associate = function () {
    // associations can be defined here
  };

  return Unit;
};
