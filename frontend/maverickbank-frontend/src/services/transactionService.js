import api from "../api/api";

const transactionService = {
  getAll: async () => {
    try {
      const response = await api.get("/transactions");
      return response.data || []; 
    } catch (error) {
      console.error("Error fetching all transactions:", error);
      return [];
    }
  },

  getById: async (id) => {
    try {
      if (!id) return null;
      const response = await api.get(`/transactions/${id}`);
      return response.data || null;
    } catch (error) {
      console.error(`Error fetching transaction with id ${id}:`, error);
      return null;
    }
  },

  create: async (transactionData) => {
    try {
      const response = await api.post("/transactions", transactionData);
      return response.data;
    } catch (error) {
      console.error("Error creating transaction:", error);
      throw error;
    }
  },

  update: async (id, transactionData) => {
    try {
      const response = await api.put(`/transactions/${id}`, transactionData);
      return response.data;
    } catch (error) {
      console.error(`Error updating transaction with id ${id}:`, error);
      throw error;
    }
  },

  delete: async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
    } catch (error) {
      console.error(`Error deleting transaction with id ${id}:`, error);
      throw error;
    }
  },
};

export default transactionService;
