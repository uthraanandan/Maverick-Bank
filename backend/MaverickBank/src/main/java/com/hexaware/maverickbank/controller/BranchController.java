package com.hexaware.maverickbank.controller;
import com.hexaware.maverickbank.dto.BranchDTO;
import com.hexaware.maverickbank.dto.ErrorResponseDTO;
import com.hexaware.maverickbank.exception.ResourceNotFoundException;
import com.hexaware.maverickbank.model.Branch;
import com.hexaware.maverickbank.repository.AccountRepository;
import com.hexaware.maverickbank.repository.BranchRepository;
import com.hexaware.maverickbank.service.IBranchService;
import jakarta.validation.Valid;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;
@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/branches")
public class BranchController {
    private static final Logger logger = LoggerFactory.getLogger(BranchController.class);

    private final IBranchService service;
    private final ModelMapper mapper;
    private final BranchRepository branchRepository;

    public BranchController(IBranchService service, ModelMapper mapper, BranchRepository branchRepository) {
        this.service = service;
        this.mapper = mapper;
        this.branchRepository = branchRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE')")
    public List<BranchDTO> getAll() {
        logger.info("Fetching all branches");
        List<BranchDTO> branches = service.getAll().stream()
                .map(b -> mapper.map(b, BranchDTO.class))
                .collect(Collectors.toList());
        logger.info("Fetched {} branches", branches.size());
        return branches;
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'EMPLOYEE', 'CUSTOMER')")
    public ResponseEntity<BranchDTO> getById(@PathVariable Long id) {
        logger.info("Fetching branch by id: {}", id);
        Branch branch = service.getById(id);
        if (branch == null) {
            logger.warn("Branch with id {} not found", id);
            return ResponseEntity.notFound().build();
        }
        logger.info("Branch found with id: {}", id);
        return ResponseEntity.ok(mapper.map(branch, BranchDTO.class));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BranchDTO> create(@Valid @RequestBody BranchDTO dto) {
        logger.info("Creating new branch with data: {}", dto);
        Branch saved = service.save(mapper.map(dto, Branch.class));
        logger.info("Branch created with id: {}", saved.getId());
        return ResponseEntity.ok(mapper.map(saved, BranchDTO.class));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BranchDTO> update(@PathVariable Long id, @Valid @RequestBody BranchDTO dto) {
        logger.info("Updating branch with id: {}", id);
        Branch existing = service.getById(id);
        if (existing == null) {
            logger.warn("Branch with id {} not found for update", id);
            return ResponseEntity.notFound().build();
        }
        Branch branch = mapper.map(dto, Branch.class);
        branch.setId(id);
        Branch updated = service.save(branch);
        logger.info("Branch updated with id: {}", id);
        return ResponseEntity.ok(mapper.map(updated, BranchDTO.class));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")  // Add security annotation consistent with other write operations
    public ResponseEntity<?> delete(@PathVariable Long id) {
        logger.info("Attempting to delete branch with id: {}", id);
        Branch branch = branchRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Branch with id {} not found for deletion", id);
                    return new ResourceNotFoundException("Branch not found");
                });

        if (!branch.getEmployees().isEmpty()) {
            logger.warn("Cannot delete branch id {} because employees are assigned", id);
            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponseDTO("BranchDeletionError",
                            "Cannot delete branch. Employees are still assigned to this branch."));
        }

        branchRepository.delete(branch);
        logger.info("Branch with id {} deleted successfully", id);
        return ResponseEntity.ok("Branch deleted successfully");
    }

}
