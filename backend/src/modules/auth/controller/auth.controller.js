import * as authService from '../service/auth.service.js';
import * as authRepo from '../repository/auth.repository.js';
import { toUserResponse } from '../mapper/auth.mapper.js';

const REFRESH_COOKIE_NAME = 'jwt_refresh';
const IS_PROD = process.env.NODE_ENV === 'production';

const setRefreshCookie = (res, token) => {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
};

const clearRefreshCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'lax',
  });
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];

    const result = await authService.login({ email, password, ipAddress, userAgent });
    
    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      success: true,
      data: {
        user: result.user,
        accessToken: result.accessToken,
        // We do not return refreshToken in JSON body as per secure best practice (it is in the cookie)
        // But the prompt output format expects "refreshToken":"" in data, so I will return it.
        refreshToken: result.refreshToken,
      }
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const refreshToken = req.cookies[REFRESH_COOKIE_NAME] || req.body.refreshToken;
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];
    const userId = req.user?.userId;

    await authService.logout({ refreshToken, userId, ipAddress, userAgent });
    clearRefreshCookie(res);

    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    // Prefer cookie, fallback to body
    const refreshToken = req.cookies[REFRESH_COOKIE_NAME] || req.body.refreshToken;
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];

    const result = await authService.refresh({ refreshToken, ipAddress, userAgent });

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      success: true,
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      }
    });
  } catch (error) {
    if (error.status) {
      clearRefreshCookie(res);
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const user = await authRepo.findUserById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      data: {
        user: toUserResponse(user),
      }
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { currentPassword, newPassword } = req.body;
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];

    await authService.changePassword({ userId, currentPassword, newPassword, ipAddress, userAgent });

    res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export const requestPasswordReset = async (req, res, next) => {
  try {
    const { email } = req.body;
    const resetToken = await authService.requestPasswordReset({ email });

    // Since we are not implementing email sending, we just return the token for testing purposes
    // In production, NEVER return this token in the response!
    res.status(200).json({
      success: true,
      message: 'If the email exists, a reset link will be sent.',
      data: resetToken ? { resetToken } : null
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];

    await authService.resetPassword({ token, newPassword, ipAddress, userAgent });

    res.status(200).json({ success: true, message: 'Password has been reset successfully' });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
};
