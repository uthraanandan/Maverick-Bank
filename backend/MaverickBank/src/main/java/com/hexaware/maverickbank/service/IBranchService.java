package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Branch;

import java.util.List;

public interface IBranchService {
    List<Branch> getAll();
    Branch getById(Long id);
    Branch save(Branch branch);
    void delete(Long id);

    List<Branch> findByBankName(String bankName);
    Branch findByBranchCode(String branchCode);
}

