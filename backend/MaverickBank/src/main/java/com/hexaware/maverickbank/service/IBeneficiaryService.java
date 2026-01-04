package com.hexaware.maverickbank.service;

import com.hexaware.maverickbank.model.Beneficiary;
import java.util.List;

public interface IBeneficiaryService {
    List<Beneficiary> getAll();
    Beneficiary getById(Long id);
    Beneficiary save(Beneficiary beneficiary);
    void delete(Long id);
    List<Beneficiary> getBeneficiariesForCustomer(Long customerId);
    Beneficiary addBeneficiaryForCustomer(Long customerId, Beneficiary beneficiary);
    List<Beneficiary> getByCustomerId(Long customerId);

}
