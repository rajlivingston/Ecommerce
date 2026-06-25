import API from './axios';

export const placeOrder = (data) => API.post('/orders', data);
export const getMyOrders = () => API.get('/orders/my');
export const getOrder = (id) => API.get(`/orders/${id}`);
export const getAllOrders = (page = 0, size = 20) => API.get(`/orders?page=${page}&size=${size}`);
export const updateOrderStatus = (id, status) => API.put(`/orders/${id}/status`, { status });
export const cancelOrder = (id) => API.put(`/orders/${id}/cancel`);
export const cancelOrderItem = (orderId, itemId) => API.delete(`/orders/${orderId}/items/${itemId}`);
