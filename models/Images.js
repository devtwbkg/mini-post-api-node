// models/Images.js
module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Images
   * @property {number} id
   * @property {string} name - ชื่อรูปภาพ
   * @property {string} filename - ชื่อไฟล์ที่เก็บในระบบ
   * @property {string} originalName - ชื่อไฟล์เดิม
   * @property {string} mimeType - ประเภทไฟล์ เช่น image/jpeg
   * @property {string} path - path เต็มของไฟล์
   * @property {string} entityType - ประเภท entity เช่น product, user, temp
   * @property {number} size - ขนาดไฟล์เป็นไบต์
   * @property {number} ownerId - ID ของเจ้าของไฟล์
   * @property {boolean} isActive - สถานะการใช้งาน
   * @property {string} createdAt - Date ISO format
   * @property {string} updatedAt - Date ISO format
   */
  const Images = sequelize.define(
    'Images',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: 'ชื่อรูปภาพ',
      },
      filename: {
        type: DataTypes.STRING,
        allowNull: false,
        comment: 'ชื่อไฟล์ที่เก็บในระบบ',
      },
      originalName: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: 'ชื่อไฟล์เดิม',
      },
      mimeType: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: 'ประเภทไฟล์ เช่น image/jpeg, image/png',
      },
      path: {
        type: DataTypes.STRING,
        allowNull: true,
        comment: 'path เต็มของไฟล์',
      },
      entityType: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'temp',
        comment: 'ประเภท entity เช่น product, user, temp',
      },
      size: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'ขนาดไฟล์เป็นไบต์',
      },
      ownerId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: 'ID ของเจ้าของไฟล์',
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: 'สถานะการใช้งาน',
      },
    },
    {
      tableName: 'images',
      freezeTableName: true, // ถ้าอยากให้ชื่อ table ตรงกับ model
      underscored: true, // ใช้ snake_case ใน column names เช่น created_at
      timestamps: true, // สร้าง createdAt, updatedAt อัตโนมัติ
      paranoid: false, // ปิด soft delete ถ้าไม่ต้องการ

      // Virtual fields
      getterMethods: {
        url() {
          const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
          return this.filename
            ? `${baseUrl}/uploads/images/${this.filename}`
            : null;
        },
      },
    }
  );

  // Associations
  Images.associate = function (models) {
    // ความสัมพันธ์กับ Products
    // Images.belongsTo(models.Product, {
    //   foreignKey: 'ownerId',
    //   as: 'product',
    //   constraints: false,
    //   scope: {
    //     entityType: 'product'
    //   }
    // });
  };

  // Static methods
  Images.findByOwner = function (ownerId, entityType = 'product') {
    return this.findAll({
      where: {
        ownerId,
        entityType,
        isActive: true,
      },
      order: [['createdAt', 'DESC']],
    });
  };

  Images.findTemporary = function (limit = 100) {
    return this.findAll({
      where: {
        entityType: 'temp',
        ownerId: 0,
      },
      limit,
      order: [['createdAt', 'ASC']],
    });
  };

  Images.cleanupOldTemporary = function (daysOld = 7) {
    const date = new Date();
    date.setDate(date.getDate() - daysOld);

    return this.destroy({
      where: {
        entityType: 'temp',
        ownerId: 0,
        createdAt: {
          [sequelize.Sequelize.Op.lt]: date,
        },
      },
    });
  };

  // Instance methods
  Images.prototype.getUrl = function () {
    const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
    return this.filename ? `${baseUrl}/uploads/images/${this.filename}` : null;
  };

  Images.prototype.updateOwner = function (ownerId, entityType) {
    return this.update({
      ownerId,
      entityType,
    });
  };


  return Images;
};
