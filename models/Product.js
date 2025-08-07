module.exports = (sequelize, DataTypes) => {
  /**
   * @typedef {object} Product
   * @property {string} id
   * @property {string} code
   * @property {string} name
   * @property {string} description
   * @property {integer} qty
   * @property {number} costPrice
   * @property {number} salePrice
   * @property {number} imageId
   * @property {number} categoryId
   * @property {number} zoneId
   * @property {number} unitId
   * @property {Date} expiredDate
   * @property {boolean} isActive
   * @property {string} createdAt Date ISO format
   * @property {string} updatedAt Date ISO format
   */
  const Product = sequelize.define(
    'Product',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      code: {
        type: DataTypes.STRING,
      },
      name: {
        type: DataTypes.STRING,
      },
      description: {
        type: DataTypes.STRING,
      },
      qty: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      costPrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      retailPrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      wholesalePrice: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      imageId: {
        type: DataTypes.INTEGER,
        get() {
          const value = this.getDataValue('imageId');
          return value ? parseInt(value) : null;
        },
        set(value) {
          this.setDataValue('imageId', value ? parseInt(value) : null);
        }
      },
      categoryId: {
        type: DataTypes.INTEGER,
        get() {
          const value = this.getDataValue('categoryId');
          return value ? parseInt(value) : null;
        },
        set(value) {
          this.setDataValue('categoryId', value ? parseInt(value) : null);
        }
      },
      zoneId: {
        type: DataTypes.INTEGER,
        get() {
          const value = this.getDataValue('zoneId');
          return value ? parseInt(value) : null;
        },
        set(value) {
          this.setDataValue('zoneId', value ? parseInt(value) : null);
        }
      },
      unitId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        get() {
          const value = this.getDataValue('unitId');
          return value ? parseInt(value) : null;
        },
        set(value) {
          this.setDataValue('unitId', value ? parseInt(value) : null);
        }
      },
      expiredDate: {
        type: DataTypes.DATE,
      },
      canExpire: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {}
  );
  Product.associate = function (models) {
    Product.belongsTo(models.Unit, {
      as: 'unit',
      through: 'ProductUnit',
      foreignKey: 'unitId',
      targetKey: 'id',
    });

    Product.belongsTo(models.Zone, {
      as: 'zone',
      through: 'ProductZone',
      foreignKey: 'zoneId',
      targetKey: 'id',
    });

    Product.belongsTo(models.Category, {
      as: 'category',
      through: 'ProductCategory',
      foreignKey: 'categoryId',
      targetKey: 'id',
    });

    Product.belongsToMany(models.Images, {
      as: 'images',
      through: 'Images',
      foreignKey: 'ownerId',
      otherKey: 'id',
    });
  };

  return Product;
};
