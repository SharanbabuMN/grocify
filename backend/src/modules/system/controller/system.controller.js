import * as systemService from '../service/system.service.js';

export const getStatus = async (req, res, next) => {
  try {
    const initialized = await systemService.isInitialized();
    res.status(200).json({
      success: true,
      data: {
        initialized
      }
    });
  } catch (error) {
    next(error);
  }
};

export const setup = async (req, res, next) => {
  try {
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];

    await systemService.setupApp(req.body, ipAddress, userAgent);

    res.status(201).json({
      success: true,
      message: 'Application initialized successfully.'
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    next(error);
  }
};
