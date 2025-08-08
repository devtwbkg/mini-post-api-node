module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Customer
   * @property {number} id
   * @property {string} name
   * @property {string} customerCode
   * @property {boolean} isActive
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const Customer = sequelize.define(
    'Customer',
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
      customerCode: {
        type: DataTypes.STRING,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: 'customers',
      freezeTableName: true, // ถ้าอยากให้ชื่อ table ตรงกับ model
      underscored: true, // ใช้ snake_case ใน column names เช่น created_at
      timestamps: true, // สร้าง createdAt, updatedAt อัตโนมัติ
      paranoid: false, // ปิด soft delete ถ้าไม่ต้องการ
    }
  );
  Customer.associate = function () {
    // associations can be defined here
  };

  // Add a class method to the Customer model
  Customer.generateCustomId = function (userId) {
    // Get current date
    const now = new Date();

    // Format date components
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    // Pad userId to 4 digits
    const paddedUserId = String(userId).padStart(4, '0');

    // Create the pattern: YYYYMMDD-USERID
    return `${year}${month}${day}-${paddedUserId}`;
  };

  return Customer;
};
