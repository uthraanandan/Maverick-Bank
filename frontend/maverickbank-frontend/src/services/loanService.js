import api from "../api/api"; 

const loanService = {

  getAllLoans: async () => {
    const response = await api.get("/loans");
    return response.data;
  },


  getLoanById: async (id) => {
    const response = await api.get(`/loans/${id}`);
    return response.data;
  },

  getLoansByCustomerId: async (customerId) => {
    const response = await api.get(`/loans/customer/${customerId}`);
    return response.data;
  },


  createLoan: async (loanData) => {
    const response = await api.post("/loans", loanData);
    return response.data;
  },


  updateLoan: async (id, loanData) => {
    const response = await api.put(`/loans/${id}`, loanData);
    return response.data;
  },

  deleteLoan: async (id) => {
    const response = await api.delete(`/loans/${id}`);
    return response.data;
  },
};

export default loanService;
