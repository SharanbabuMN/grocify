import * as userService from '../service/user.service.js';

export const getUsers = async (req, res, next) => {
  try {
    const users = await userService.getUsers();
    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

export const createUserStaff = async (req, res, next) => {
  try {
    const user = await userService.createUserStaff(
      req.body,
      req.user.userId,
      req.ip,
      req.headers['user-agent']
    );
    res.status(201).json({
      success: true,
      data: user,
      message: 'Staff user created successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserStaff = async (req, res, next) => {
  try {
    const user = await userService.updateUserStaff(
      req.params.id,
      req.body,
      req.user.userId,
      req.ip,
      req.headers['user-agent']
    );
    res.status(200).json({
      success: true,
      data: user,
      message: 'Staff user updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const user = await userService.updateUserStatus(
      req.params.id,
      req.body.status,
      req.user.userId,
      req.ip,
      req.headers['user-agent']
    );
    res.status(200).json({
      success: true,
      data: user,
      message: `Staff user status updated to ${req.body.status} successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const result = await userService.resetUserPassword(
      req.params.id,
      req.body.password,
      req.user.userId,
      req.ip,
      req.headers['user-agent']
    );
    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};
