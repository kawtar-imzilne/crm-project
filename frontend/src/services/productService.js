import api from './api';

export const getProducts = () => api.get('/products');
export const createProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => {
  // Pour les FormData avec fichiers, utiliser POST avec _method=PUT
  if (data instanceof FormData) {
    data.append('_method', 'PUT');
    return api.post(`/products/${id}`, data);
  }
  // Pour les données normales, utiliser PUT
  return api.put(`/products/${id}`, data);
};
export const deleteProduct = (id) => api.delete(`/products/${id}`);