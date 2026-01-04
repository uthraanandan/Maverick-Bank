import api from "../api/api";

const customerService = {
  
  getAll: async () => {
    try {
      const response = await api.get("/customers");
      return response.data || [];
    } catch (error) {
      console.error("Error fetching all customers:", error);
      return [];
    }
  },
  getById: async (id) => {
    try {
      if (!id) return null;
      const response = await api.get(`/customers/${id}`);
      return response.data || null;
    } catch (error) {
      console.error(`Error fetching customer with id ${id}:`, error);
      return null;
    }
  },


  getByUsername: async (username) => {
    try {
      if (!username) return null;
      const response = await api.get(`/customers/username/${username}`);
      return response.data || null;
    } catch (error) {
      console.error(`Error fetching customer with username ${username}:`, error);
      return null;
    }
  },


  create: async (customerData) => {
    try {
      const response = await api.post("/customers", customerData);
      return response.data;
    } catch (error) {
     
      if (error.response && error.response.data) {
        throw new Error(error.response.data);
      }
      throw error;
    }
  },

  
  update: async (id, customerData) => {
    try {
      const response = await api.put(`/customers/${id}`, customerData);
      return response.data;
    } catch (error) {
      console.error(`Error updating customer with id ${id}:`, error);
      throw error;
    }
  },

 
  delete: async (id) => {
    try {
      await api.delete(`/customers/${id}`);
    } catch (error) {
      console.error(`Error deleting customer with id ${id}:`, error);
      throw error;
    }
  },
};

export default customerService;
