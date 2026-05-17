import jwt from "jsonwebtoken";
import { Op } from "sequelize";

import ErrorResponse from "../utils/ErrorResponse.js"
import { generateHash } from "../utils/hashing.js";
import { USER_ROLE, USER_STATUS } from "../utils/constants.js";
import { isEmpty, isNotEmpty } from "../utils/string.js";
import { serializeUser } from "../utils/serializers.js";

export function createAuthService({ User, fileService }) {
  if (!User) {
    throw new Error("createAuthService requires { User } model");
  }

  if (!fileService) {
    throw new Error("createAuthService requires { fileService }");
  }

  function normalizeRoles(roles) {
    return Array.isArray(roles) && roles.length ? roles.map((r) => String(r).toUpperCase()) : ["USER"];
  }

  function buildJwtToken(user) {
    if (typeof user.getGeneratedToken === "function") {
      return user.getGeneratedToken();
    }

    return jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || "15m",
    });
  }

  async function login({ email, password }) {
    if (!email || !password) {
      throw new ErrorResponse(400, "Please provide an email and password");
    }

    const user = await User.findOne({ where: { email, status: USER_STATUS.ACTIVE } });
    if (!user || !(await user.matchPassword(password))) {
      throw new ErrorResponse(401, "Invalid Email or Password!");
    }

    const token = buildJwtToken(user);
    return { user, token };
  }

  async function register(payload) {
    const { email, password, roles, firstName, lastName, phone,
      country, institution, occupation, linkedinUrl } = payload;

    if (isEmpty(email) || isEmpty(password)) {
      throw new ErrorResponse(400, "Please provide an email and password");
    }

    if (await User.findOne({ where: { email } })) {
      throw new ErrorResponse(400, "Email already in use");
    }

    if (isEmpty(firstName) || isEmpty(lastName) || isEmpty(institution) || isEmpty(occupation) || isEmpty(country)) {
      throw new ErrorResponse(400, "Please provide firstName, lastName, institution, occupation, and country");
    }

    const normalizedRoles = normalizeRoles(roles);

    if (normalizedRoles.includes(USER_ROLE.ADMIN)) {
      throw new ErrorResponse(401, "Invalid Role!");
    }

    const [user] = await User.bulkCreate([{
      email,
      password,
      roles: normalizedRoles,
      status: USER_STATUS.ACTIVE,
      firstName,
      lastName,
      institution,
      occupation,
      country,
      phone,
      linkedinUrl,
    }], { individualHooks: true, returning: true });

    const token = buildJwtToken(user);

    return { user: serializeUser(user), token };
  }

  async function getMe(user) {
    let cvFilePath = null;
    let photoFilePath = null;

    if (user.cvFileId) {
      cvFilePath = await fileService.getFilePathById(user.cvFileId);
    }

    if (user.photoFileId) {
      photoFilePath = await fileService.getFilePathById(user.photoFileId);
    }

    return serializeUser(user, cvFilePath, photoFilePath);
  }

  async function updateMyDetails(userId, payload) {
    const { firstName, lastName, phone, institution, occupation, country,
      linkedinUrl, photoFilePath, cvFilePath } = payload;

    const updates = {};

    if (isNotEmpty(firstName)) {
      updates.firstName = firstName;
    }

    if (isNotEmpty(lastName)) {
      updates.lastName = lastName;
    }

    if (isNotEmpty(phone)) {
      updates.phone = phone;
    }

    if (isNotEmpty(country)) {
      updates.country = country;
    }

    if (isNotEmpty(institution)) {
      updates.institution = institution;
    }

    if (isNotEmpty(occupation)) {
      updates.occupation = occupation;
    }

    if (isNotEmpty(linkedinUrl)) {
      updates.linkedinUrl = linkedinUrl;
    }

    if (isNotEmpty(photoFilePath)) {
      updates.photoFileId = await fileService.getFileIdByPath(photoFilePath, {
        fieldName: "photoFilePath",
      });
    }

    if (isNotEmpty(cvFilePath)) {
      updates.cvFileId = await fileService.getFileIdByPath(cvFilePath, {
        fieldName: "cvFilePath",
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      throw new ErrorResponse(404, "User not found");
    }

    await user.update(updates);

    let resolvedCvFilePath = null;
    let resolvedPhotoFilePath = null;

    if (user.cvFileId) {
      resolvedCvFilePath = await fileService.getFilePathById(user.cvFileId);
    }

    if (user.photoFileId) {
      resolvedPhotoFilePath = await fileService.getFilePathById(user.photoFileId);
    }

    return serializeUser(user, resolvedCvFilePath, resolvedPhotoFilePath);
  }

  async function updateMyPassword(userId, { currentPassword, newPassword }) {
    if (!currentPassword || !newPassword) {
      throw new ErrorResponse(400, "Please provide your current password and the new password");
    }

    const user = await User.findByPk(userId);

    if (!user) {
      throw new ErrorResponse(404, "User not found");
    }

    if (!(await user.matchPassword(currentPassword))) {
      throw new ErrorResponse(400, "Password is incorrect");
    }

    user.password = newPassword;
    await user.save();

    const token = buildJwtToken(user);
    return { user, token };
  }

  async function forgotPassword({ email }) {
    if (!email) {
      throw new ErrorResponse(400, "Please provide your email");
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new ErrorResponse(404, `User with email ${email} not found`);
    }

    const resetToken = user.prepareResetPasswordToken();
    await user.save();

    return resetToken;
  }

  async function resetPassword({ resetToken, password }) {
    if (!password) {
      throw new ErrorResponse(400, "Please provide a password");
    }

    const resetPasswordToken = generateHash(resetToken);

    const user = await User.findOne({
      where: {
        resetPasswordToken,
        resetPasswordExpiresAt: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      throw new ErrorResponse(400, "Invalid Token");
    }

    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpiresAt = null;
    await user.save();

    const token = buildJwtToken(user);
    return { user, token };
  }

  return {
    login,
    register,
    getMe,
    updateMyDetails,
    updateMyPassword,
    forgotPassword,
    resetPassword,
  };
}
