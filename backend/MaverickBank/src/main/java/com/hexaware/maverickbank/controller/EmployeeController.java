package com.hexaware.maverickbank.controller;

import com.hexaware.maverickbank.dto.EmployeeDTO;
import com.hexaware.maverickbank.model.Employee;
import com.hexaware.maverickbank.service.IEmployeeService;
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
@RequestMapping("/employees")
public class EmployeeController {

    private static final Logger logger = LoggerFactory.getLogger(EmployeeController.class);

    private final IEmployeeService service;
    private final ModelMapper mapper;

    public EmployeeController(IEmployeeService service, ModelMapper mapper) {
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<EmployeeDTO> getAll() {
        logger.info("Fetching all employees");
        List<EmployeeDTO> employees = service.getAllEmployees().stream()
                .map(employee -> mapper.map(employee, EmployeeDTO.class))
                .collect(Collectors.toList());
        logger.info("Fetched {} employees", employees.size());
        return employees;
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<EmployeeDTO> getById(@PathVariable Long id) {
        logger.info("Fetching employee by id: {}", id);
        Employee employee = service.getEmployeeById(id);
        if (employee == null) {
            logger.warn("Employee with id {} not found", id);
            return ResponseEntity.notFound().build();
        }
        logger.info("Employee found with id: {}", id);
        return ResponseEntity.ok(mapper.map(employee, EmployeeDTO.class));
    }

    @GetMapping("/username/{username}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('EMPLOYEE')")
    public ResponseEntity<EmployeeDTO> getByUsername(@PathVariable String username) {
        logger.info("Fetching employee by username: {}", username);
        Employee employee = service.getEmployeeByUsername(username);
        if (employee == null) {
            logger.warn("Employee not found for username: {}", username);
            return ResponseEntity.notFound().build();
        }
        logger.info("Employee found for username: {}", username);
        return ResponseEntity.ok(mapper.map(employee, EmployeeDTO.class));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public EmployeeDTO create(@Valid @RequestBody EmployeeDTO dto) {
        logger.info("Creating new employee with username: {}", dto.getName());
        Employee employee = mapper.map(dto, Employee.class);
        Employee saved = service.saveEmployee(employee);
        logger.info("Employee created with id: {}", saved.getId());
        return mapper.map(saved, EmployeeDTO.class);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public EmployeeDTO update(@PathVariable Long id, @Valid @RequestBody EmployeeDTO dto) {
        logger.info("Updating employee with id: {}", id);
        Employee employee = mapper.map(dto, Employee.class);
        employee.setId(id);
        Employee updated = service.saveEmployee(employee);
        logger.info("Employee updated with id: {}", id);
        return mapper.map(updated, EmployeeDTO.class);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        logger.info("Deleting employee with id: {}", id);
        service.deleteEmployee(id);
        logger.info("Employee deleted with id: {}", id);
    }
}

