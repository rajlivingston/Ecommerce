import API from './axios';

export const getProducts = (page = 0, size = 12, sortBy = 'createdAt') =>
  API.get(`/products?page=${page}&size=${size}&sortBy=${sortBy}`);

export const getProduct = (id) => API.get(`/products/${id}`);

export const searchProducts = (keyword, page = 0, size = 12) =>
  API.get(`/products/search?keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`);

export const getByCategory = (category, page = 0, size = 12) =>
  API.get(`/products/category/${encodeURIComponent(category)}?page=${page}&size=${size}`);

export const getCategories = () => API.get('/products/categories');

export const addProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);
