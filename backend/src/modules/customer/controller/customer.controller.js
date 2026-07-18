import * as customerService from '../service/customer.service.js';
import { toCustomerDTO } from '../mapper/customer.mapper.js';

export const createCustomer = async (req, res, next) => {
  try {
    const customer = await customerService.createCustomer(
      req.body,
      req.user.userId,
      req.ip,
      req.headers['user-agent']
    );
    res.status(201).json({
      success: true,
      data: toCustomerDTO(customer),
      message: 'Customer created successfully.'
    });
  } catch (error) {
    next(error);
  }
};

export const updateCustomer = async (req, res, next) => {
  try {
    const customer = await customerService.updateCustomer(
      req.params.id,
      req.body,
      req.user.userId,
      req.ip,
      req.headers['user-agent']
    );
    res.status(200).json({
      success: true,
      data: toCustomerDTO(customer),
      message: 'Customer updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const customer = await customerService.updateStatus(
      req.params.id,
      req.body.status,
      req.user.userId,
      req.ip,
      req.headers['user-agent']
    );
    res.status(200).json({
      success: true,
      data: toCustomerDTO(customer),
      message: 'Customer status updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCustomer = async (req, res, next) => {
  try {
    await customerService.deleteCustomer(
      req.params.id,
      req.user.userId,
      req.ip,
      req.headers['user-agent']
    );
    res.status(200).json({
      success: true,
      message: 'Customer deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomers = async (req, res, next) => {
  try {
    const result = await customerService.getCustomers(req.query);
    res.status(200).json({
      success: true,
      data: result.data.map(toCustomerDTO),
      meta: result.meta
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerById = async (req, res, next) => {
  try {
    const customer = await customerService.getCustomerById(req.params.id);
    res.status(200).json({
      success: true,
      data: toCustomerDTO(customer)
    });
  } catch (error) {
    next(error);
  }
};
