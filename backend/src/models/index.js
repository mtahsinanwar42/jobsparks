import { DataTypes } from "sequelize";

import UserModel from "./User.js";
import FileModel from "./File.js";
import CvKeywordModel from "./CvKeyword.js";
import JobModel from "./Job.js";

export const initModels = (sequelize) => {
  const User = UserModel(sequelize, DataTypes);
  const File = FileModel(sequelize, DataTypes);
  const CvKeyword = CvKeywordModel(sequelize, DataTypes);
  const Job = JobModel(sequelize, DataTypes);

  User.belongsTo(File, { foreignKey: "cvFileId", as: "cvFile" });
  User.belongsTo(File, { foreignKey: "photoFileId", as: "photoFile" });

  User.hasMany(File, { foreignKey: "uploadedBy", as: "uploadedFiles" });
  File.belongsTo(User, { foreignKey: "uploadedBy", as: "uploader" });

  User.hasMany(CvKeyword, { foreignKey: "userId", as: "cvKeywords" });
  CvKeyword.belongsTo(User, { foreignKey: "userId", as: "user" });

  User.hasMany(Job, { foreignKey: "savedBy", as: "savedJobs" });
  Job.belongsTo(User, { foreignKey: "savedBy", as: "saver" });

  return {
    User,
    File,
    CvKeyword,
    Job,
  };
};
