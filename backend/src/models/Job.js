export default (sequelize, DataTypes) => {
  const Job = sequelize.define(
    "Job",
    {
      id: {
        type: DataTypes.BIGINT,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      linkedinJobId: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: "linkedin_job_id",
      },
      title: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: "title",
      },
      company: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: "company",
      },
      location: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: "location",
      },
      url: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: "url",
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "",
        field: "description",
      },
      status: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        field: "status",
      },
      registeredSponsor: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: "registered_sponsor",
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: "notes",
      },
      savedBy: {
        type: DataTypes.BIGINT,
        allowNull: false,
        field: "saved_by",
      },
      postedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: "posted_at",
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: "created_at",
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
        field: "updated_at",
      },
    },
    {
      schema: "jobsparks",
      tableName: "job",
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

  return Job;
};
