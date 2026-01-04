package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Branch;
import com.hexaware.maverickbank.repository.BranchRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class BranchServiceImpl implements IBranchService {
    private final BranchRepository branchRepository;

    public BranchServiceImpl(BranchRepository branchRepository) {
        this.branchRepository = branchRepository;
    }

    @Override
    public List<Branch> getAll() {
        return branchRepository.findAll();
    }

    @Override
    public Branch getById(Long id) {
        return branchRepository.findById(id).orElse(null);
    }

    @Override
    public Branch save(Branch branch) {
        return branchRepository.save(branch);
    }

    @Override
    public void delete(Long id) {
        branchRepository.deleteById(id);
    }

    @Override
    public List<Branch> findByBankName(String bankName) {
        return branchRepository.findByBankName(bankName);
    }

    @Override
    public Branch findByBranchCode(String branchCode) {
        return branchRepository.findByBranchCode(branchCode).orElse(null);
    }
}
