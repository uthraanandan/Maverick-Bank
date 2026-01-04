package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Beneficiary;
import com.hexaware.maverickbank.model.Customer;
import com.hexaware.maverickbank.repository.BeneficiaryRepository;
import com.hexaware.maverickbank.repository.CustomerRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BeneficiaryServiceImpl implements IBeneficiaryService {
    private final BeneficiaryRepository beneficiaryRepository;
    private final CustomerRepository customerRepository;

    public BeneficiaryServiceImpl(BeneficiaryRepository beneficiaryRepository, CustomerRepository customerRepository) {
        this.beneficiaryRepository = beneficiaryRepository;
        this.customerRepository = customerRepository;
    }

    @Override
    public List<Beneficiary> getAll() {
        return beneficiaryRepository.findAll();
    }

    @Override
    public Beneficiary getById(Long id) {
        return beneficiaryRepository.findById(id).orElse(null);
    }

    @Override
    public Beneficiary save(Beneficiary beneficiary) {
        return beneficiaryRepository.save(beneficiary);
    }

    @Override
    public void delete(Long id) {
        beneficiaryRepository.deleteById(id);
    }

    @Override
    public List<Beneficiary> getBeneficiariesForCustomer(Long customerId) {
        return beneficiaryRepository.findByCustomerId(customerId);
    }

    @Override
    public Beneficiary addBeneficiaryForCustomer(Long customerId, Beneficiary beneficiary) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        beneficiary.setCustomer(customer);
        return beneficiaryRepository.save(beneficiary);
    }
    @Override
    public List<Beneficiary> getByCustomerId(Long customerId) {
        return beneficiaryRepository.findByCustomerId(customerId);
    }

}
