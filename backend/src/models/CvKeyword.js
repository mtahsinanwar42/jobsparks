export default (sequelize, DataTypes) => {
  const CvKeyword = sequelize.define(
    "CvKeyword",
    {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      userId: {
        type: DataTypes.BIGINT,
        allowNull: false,
        field: "user_id",
      },
      keyword: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: "keyword",
      },
      category: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: "category",
      },
      score: {
        type: DataTypes.BIGINT,
        allowNull: false,
        defaultValue: 0,
        field: "score",
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "created_at",
        defaultValue: DataTypes.NOW,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "updated_at",
        defaultValue: DataTypes.NOW,
      },
    },
    {
      schema: "jobsparks",
      tableName: "cv_keyword",
      freezeTableName: true,
      createdAt: "createdAt",
      updatedAt: "updatedAt",
      hooks: {
        beforeCreate(record) {
          const now = new Date();
          record.createdAt = record.createdAt ?? now;
          record.updatedAt = record.updatedAt ?? now;
        },
        beforeUpdate(record) {
          record.updatedAt = new Date();
        },
      },
    }
  );

  return CvKeyword;
};
