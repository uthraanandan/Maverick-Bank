package com.hexaware.maverickbank.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexaware.maverickbank.dto.EmployeeDTO;
import com.hexaware.maverickbank.model.Employee;
import com.hexaware.maverickbank.service.IEmployeeService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.List;

@WebMvcTest(EmployeeController.class)
class EmployeeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IEmployeeService service;

    @MockBean
    private ModelMapper mapper;

    @MockBean
    private com.hexaware.maverickbank.security.JwtUtil jwtUtil;

    @MockBean
    private com.hexaware.maverickbank.security.MyUserDetailsService myUserDetailsService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testGetAllEmployees() throws Exception {
        Employee employee = new Employee();
        employee.setId(1L);
        employee.setName("Alice");
        EmployeeDTO dto = new EmployeeDTO();
        dto.setId(1L);
        dto.setName("Alice");

        Mockito.when(service.getAllEmployees()).thenReturn(List.of(employee));
        Mockito.when(mapper.map(employee, EmployeeDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/employees"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[0].name", is("Alice")));
    }

    @Test
    @WithMockUser(roles = {"EMPLOYEE"})
    void testGetEmployeeById_Found() throws Exception {
        Employee employee = new Employee();
        employee.setId(2L);
        employee.setName("Bob");
        EmployeeDTO dto = new EmployeeDTO();
        dto.setId(2L);
        dto.setName("Bob");

        Mockito.when(service.getEmployeeById(2L)).thenReturn(employee);
        Mockito.when(mapper.map(employee, EmployeeDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/employees/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(2)))
                .andExpect(jsonPath("$.name", is("Bob")));
    }

    @Test
    @WithMockUser(roles = {"EMPLOYEE"})
    void testGetEmployeeById_NotFound() throws Exception {
        Mockito.when(service.getEmployeeById(3L)).thenReturn(null);

        mockMvc.perform(get("/employees/3"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testCreateEmployee() throws Exception {
        EmployeeDTO requestDto = new EmployeeDTO();
        requestDto.setName("Charlie");
        requestDto.setPosition("Developer");
        requestDto.setBranchId(1L);
        requestDto.setUserAccountId(1L);

        Employee employee = new Employee();
        employee.setId(5L);

        Employee saved = new Employee();
        saved.setId(5L);

        EmployeeDTO responseDto = new EmployeeDTO();
        responseDto.setId(5L);

        Mockito.when(mapper.map(any(EmployeeDTO.class), eq(Employee.class))).thenReturn(employee);
        Mockito.when(service.saveEmployee(any(Employee.class))).thenReturn(saved);
        Mockito.when(mapper.map(saved, EmployeeDTO.class)).thenReturn(responseDto);

        mockMvc.perform(post("/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDto))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(5)));
    }


    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testUpdateEmployee() throws Exception {
        EmployeeDTO dto = new EmployeeDTO();
        dto.setName("Updated Charlie");
        dto.setPosition("Manager");
        dto.setBranchId(1L);
        dto.setUserAccountId(2L);

        Employee existing = new Employee();
        existing.setId(5L);

        Employee employee = new Employee();
        employee.setId(5L);

        Employee updated = new Employee();
        updated.setId(5L);

        EmployeeDTO responseDto = new EmployeeDTO();
        responseDto.setId(5L);

        Mockito.when(service.getEmployeeById(5L)).thenReturn(existing);
        Mockito.when(mapper.map(dto, Employee.class)).thenReturn(employee);
        Mockito.when(service.saveEmployee(employee)).thenReturn(updated);
        Mockito.when(mapper.map(updated, EmployeeDTO.class)).thenReturn(responseDto);

        mockMvc.perform(put("/employees/5")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(5)));
    }


    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testDeleteEmployee() throws Exception {
        Mockito.doNothing().when(service).deleteEmployee(6L);

        mockMvc.perform(delete("/employees/6")
                        .with(csrf()))
                .andExpect(status().isOk());
    }
}

