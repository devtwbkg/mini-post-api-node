// migrations/[timestamp]-create-images.js

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // สร้าง images table
      await queryInterface.createTable('images', {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: Sequelize.INTEGER,
        },
        name: {
          type: Sequelize.STRING,
          allowNull: false,
          comment: 'ชื่อรูปภาพ',
        },
        filename: {
          type: Sequelize.STRING,
          allowNull: false,
          comment: 'ชื่อไฟล์ที่เก็บในระบบ',
        },
        original_name: {
          // snake_case
          type: Sequelize.STRING,
          allowNull: true,
          comment: 'ชื่อไฟล์เดิม',
        },
        mime_type: {
          // snake_case
          type: Sequelize.STRING,
          allowNull: true,
          comment: 'ประเภทไฟล์ เช่น image/jpeg',
        },
        size: {
          type: Sequelize.INTEGER,
          allowNull: true,
          comment: 'ขนาดไฟล์เป็นไบต์',
        },
        path: {
          type: Sequelize.STRING,
          allowNull: true,
          comment: 'path เต็มของไฟล์',
        },
        owner_id: {
          // snake_case
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 0,
          comment: 'ID ของเจ้าของไฟล์',
        },
        entity_type: {
          // snake_case
          type: Sequelize.STRING,
          allowNull: false,
          defaultValue: 'temp',
          comment: 'ประเภท entity เช่น product, user, temp',
        },
        is_active: {
          // snake_case
          type: Sequelize.BOOLEAN,
          allowNull: false,
          defaultValue: true,
          comment: 'สถานะการใช้งาน',
        },
        created_at: {
          // snake_case
          allowNull: false,
          type: Sequelize.DATE,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
        updated_at: {
          // snake_case
          allowNull: false,
          type: Sequelize.DATE,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        },
      });

      console.log('✅ images table created successfully');

      // เพิ่ม indexes ทันทีในไฟล์เดียวกัน
      await queryInterface.addIndex('images', ['owner_id', 'entity_type'], {
        name: 'idx_images_owner_entity',
      });
      console.log('✅ Index idx_images_owner_entity created');

      await queryInterface.addIndex('images', ['filename'], {
        name: 'idx_images_filename',
        unique: true,
      });
      console.log('✅ Index idx_images_filename created');

      await queryInterface.addIndex('images', ['created_at'], {
        name: 'idx_images_created_at',
      });
      console.log('✅ Index idx_images_created_at created');

      await queryInterface.addIndex('images', ['is_active'], {
        name: 'idx_images_is_active',
      });
      console.log('✅ Index idx_images_is_active created');

      await queryInterface.addIndex(
        'images',
        ['entity_type', 'is_active', 'created_at'],
        {
          name: 'idx_images_entity_active_created',
        }
      );
      console.log('✅ Index idx_images_entity_active_created created');

      console.log('🎉 images table and all indexes created successfully!');
    } catch (error) {
      console.error('❌ Error creating images table:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    try {
      // ลบ indexes ก่อน
      await queryInterface
        .removeIndex('images', 'idx_images_owner_entity')
        .catch(() => {});
      await queryInterface
        .removeIndex('images', 'idx_images_filename')
        .catch(() => {});
      await queryInterface
        .removeIndex('images', 'idx_images_created_at')
        .catch(() => {});
      await queryInterface
        .removeIndex('images', 'idx_images_is_active')
        .catch(() => {});
      await queryInterface
        .removeIndex('images', 'idx_images_entity_active_created')
        .catch(() => {});

      console.log('✅ All indexes removed');

      // ลบ table
      await queryInterface.dropTable('images');
      console.log('✅ images table dropped successfully');
    } catch (error) {
      console.error('❌ Error dropping images table:', error);
      throw error;
    }
  },
};
