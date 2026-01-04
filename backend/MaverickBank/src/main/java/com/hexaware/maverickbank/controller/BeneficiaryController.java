package com.hexaware.maverickbank.controller;

import com.hexaware.maverickbank.dto.BeneficiaryDTO;
import com.hexaware.maverickbank.model.Beneficiary;
import com.hexaware.maverickbank.service.IBeneficiaryService;
import jakarta.validation.Valid;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/beneficiaries")
public class BeneficiaryController {

    private static final Logger logger = LoggerFactory.getLogger(BeneficiaryController.class);

    private final IBeneficiaryService service;
    private final ModelMapper mapper;

    public BeneficiaryController(IBeneficiaryService service, ModelMapper mapper) {
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE') or hasRole('CUSTOMER')")
    public List<BeneficiaryDTO> getAll() {
        logger.info("Fetching all beneficiaries");
        List<BeneficiaryDTO> beneficiaries = service.getAll().stream()
                .map(b -> mapper.map(b, BeneficiaryDTO.class))
                .collect(Collectors.toList());
        logger.info("Fetched {} beneficiaries", beneficiaries.size());
        return beneficiaries;
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('CUSTOMER')")
    public ResponseEntity<BeneficiaryDTO> getById(@PathVariable Long id) {
        logger.info("Fetching beneficiary by id: {}", id);
        Beneficiary beneficiary = service.getById(id);
        if (beneficiary == null) {
            logger.warn("Beneficiary with id {} not found", id);
            return ResponseEntity.notFound().build();
        }
        logger.info("Beneficiary found with id: {}", id);
        return ResponseEntity.ok(mapper.map(beneficiary, BeneficiaryDTO.class));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public List<BeneficiaryDTO> getByCustomerId(@PathVariable Long customerId) {
        logger.info("Fetching beneficiaries for customer id: {}", customerId);
        List<BeneficiaryDTO> beneficiaries = service.getByCustomerId(customerId).stream()
                .map(b -> mapper.map(b, BeneficiaryDTO.class))
                .collect(Collectors.toList());
        logger.info("Fetched {} beneficiaries for customer id: {}", beneficiaries.size(), customerId);
        return beneficiaries;
    }

    @PostMapping("/customer/{customerId}")
    public ResponseEntity<BeneficiaryDTO> addBeneficiary(
            @PathVariable Long customerId,
            @RequestBody @Valid BeneficiaryDTO dto) {
        logger.info("Adding beneficiary for customer id: {}", customerId);
        Beneficiary beneficiary = new Beneficiary();
        beneficiary.setBeneficiaryName(dto.getBeneficiaryName());
        beneficiary.setBeneficiaryAccountNumber(dto.getBeneficiaryAccountNumber());
        beneficiary.setBankName(dto.getBankName());
        beneficiary.setBranchName(dto.getBranchName());
        beneficiary.setIfscCode(dto.getIfscCode());

        Beneficiary saved = service.addBeneficiaryForCustomer(customerId, beneficiary);
        logger.info("Beneficiary added with id: {} for customer id: {}", saved.getId(), customerId);

        BeneficiaryDTO savedDto = mapper.map(saved, BeneficiaryDTO.class);
        savedDto.setCustomerId(customerId);
        return ResponseEntity.ok(savedDto);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<BeneficiaryDTO> update(@PathVariable Long id, @Valid @RequestBody BeneficiaryDTO dto) {
        logger.info("Updating beneficiary with id: {}", id);
        Beneficiary existing = service.getById(id);
        if (existing == null) {
            logger.warn("Beneficiary with id {} not found for update", id);
            return ResponseEntity.notFound().build();
        }
        Beneficiary beneficiary = mapper.map(dto, Beneficiary.class);
        beneficiary.setId(id);

        Beneficiary updated = service.addBeneficiaryForCustomer(dto.getCustomerId(), beneficiary);
        logger.info("Beneficiary updated with id: {}", id);
        return ResponseEntity.ok(mapper.map(updated, BeneficiaryDTO.class));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        logger.info("Deleting beneficiary with id: {}", id);
        Beneficiary existing = service.getById(id);
        if (existing == null) {
            logger.warn("Beneficiary with id {} not found for delete", id);
            return ResponseEntity.notFound().build();
        }
        service.delete(id);
        logger.info("Beneficiary deleted with id: {}", id);
        return ResponseEntity.noContent().build();
    }
}

