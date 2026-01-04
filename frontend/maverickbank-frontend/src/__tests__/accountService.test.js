import api from "../api/api";
import accountService from "../services/accountService";

jest.mock("../api/api"); 

describe("accountService", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test("getAllAccounts should fetch all accounts", async () => {
    const mockData = [{ id: 1, type: "SAVINGS" }];
    api.get.mockResolvedValue({ data: mockData });

    const result = await accountService.getAllAccounts();

    expect(api.get).toHaveBeenCalledWith("/accounts");
    expect(result).toEqual(mockData);
  });

  test("getCustomerAccounts should fetch accounts for a customer", async () => {
    const mockData = [{ id: 2, type: "CHECKING" }];
    api.get.mockResolvedValue({ data: mockData });

    const result = await accountService.getCustomerAccounts(123);

    expect(api.get).toHaveBeenCalledWith("/accounts/customer/123");
    expect(result).toEqual(mockData);
  });

  test("getAccountById should fetch account by ID", async () => {
    const mockData = { id: 1, type: "SAVINGS" };
    api.get.mockResolvedValue({ data: mockData });

    const result = await accountService.getAccountById(1);

    expect(api.get).toHaveBeenCalledWith("/accounts/1");
    expect(result).toEqual(mockData);
  });

  test("openAccount should create an account", async () => {
    const newAccount = { type: "CHECKING" };
    const mockData = { id: 3, ...newAccount };
    api.post.mockResolvedValue({ data: mockData });

    const result = await accountService.openAccount(newAccount);

    expect(api.post).toHaveBeenCalledWith("/accounts", newAccount);
    expect(result).toEqual(mockData);
  });

  test("updateAccount should update an account", async () => {
    const updatedAccount = { type: "SAVINGS" };
    const mockData = { id: 1, ...updatedAccount };
    api.put.mockResolvedValue({ data: mockData });

    const result = await accountService.updateAccount(1, updatedAccount);

    expect(api.put).toHaveBeenCalledWith("/accounts/1", updatedAccount);
    expect(result).toEqual(mockData);
  });

  test("deleteAccount should delete an account", async () => {
    api.delete.mockResolvedValue({});

    await accountService.deleteAccount(1);

    expect(api.delete).toHaveBeenCalledWith("/accounts/1");
  });

  test("approveAccount should approve an account", async () => {
    const mockData = { id: 1, approved: true };
    api.put.mockResolvedValue({ data: mockData });

    const result = await accountService.approveAccount(1);

    expect(api.put).toHaveBeenCalledWith("/accounts/1/approve");
    expect(result).toEqual(mockData);
  });

  test("getBalance should fetch account balance", async () => {
    const mockData = { balance: 5000 };
    api.get.mockResolvedValue({ data: mockData });

    const result = await accountService.getBalance(1);

    expect(api.get).toHaveBeenCalledWith("/accounts/1/balance");
    expect(result).toEqual(mockData);
  });
});


