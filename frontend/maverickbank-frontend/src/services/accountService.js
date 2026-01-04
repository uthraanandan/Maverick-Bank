import api from "../api/api";

const API_URL = "/accounts";

const getAllAccounts = async () => {
  const response = await api.get(API_URL);
  return response.data;
};


const getCustomerAccounts = async (customerId) => {
  const response = await api.get(`/accounts/customer/${customerId}`);
 return response.data;
};


const getAccountById = async (id) => {
  const response = await api.get(`${API_URL}/${id}`);
  return response.data;
};

const openAccount = async (accountData) => {
  const response = await api.post(API_URL, accountData);
  return response.data;
};

const updateAccount = async (id, accountData) => {
  const response = await api.put(`${API_URL}/${id}`, accountData);
  return response.data;
};

const deleteAccount = async (id) => {
  await api.delete(`${API_URL}/${id}`);
};

const approveAccount = async (id) => {
  const response = await api.put(`${API_URL}/${id}/approve`);
  return response.data;
};
const getBalance = async (id) => {
  const response = await api.get(`${API_URL}/${id}/balance`);
  return response.data;
};

const accountService = {
  getAllAccounts,
  getCustomerAccounts, 
  getAccountById,
  openAccount,
  updateAccount,
  deleteAccount,
  approveAccount,
   getBalance,
};

export default accountService;
