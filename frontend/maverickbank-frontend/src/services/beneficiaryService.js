import api from "../api/api";

const API_URL = "/beneficiaries"; 


const getAllBeneficiaries = async () => {
  const response = await api.get(API_URL);
  return response.data;
};


const getBeneficiariesByCustomer = async (customerId) => {
  const response = await api.get(`${API_URL}/customer/${customerId}`);
  return response.data;
};


const getBeneficiaryById = async (id) => {
  const response = await api.get(`${API_URL}/${id}`);
  return response.data;
};


const createBeneficiary = async (customerId, beneficiaryData) => {
  const response = await api.post(`${API_URL}/customer/${customerId}`, beneficiaryData);
  return response.data;
};


const updateBeneficiary = async (id, beneficiaryData) => {
  const response = await api.put(`${API_URL}/${id}`, beneficiaryData);
  return response.data;
};


const deleteBeneficiary = async (id) => {
  await api.delete(`${API_URL}/${id}`);
};

const beneficiaryService = {
  getAllBeneficiaries,
  getBeneficiariesByCustomer, 
  getBeneficiaryById,
  createBeneficiary,
  updateBeneficiary,
  deleteBeneficiary,
};

export default beneficiaryService;
