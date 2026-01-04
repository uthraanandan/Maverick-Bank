package com.hexaware.maverickbank.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexaware.maverickbank.dto.LoanDTO;
import com.hexaware.maverickbank.model.Customer;
import com.hexaware.maverickbank.model.Loan;
import com.hexaware.maverickbank.repository.CustomerRepository;
import com.hexaware.maverickbank.service.ILoanService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(LoanController.class)
public class LoanControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ILoanService service;

    @MockBean
    private ModelMapper mapper;

    @MockBean
    private com.hexaware.maverickbank.security.JwtUtil jwtUtil;

    @MockBean
    private com.hexaware.maverickbank.security.MyUserDetailsService myUserDetailsService;

    @Autowired
    private ObjectMapper objectMapper;
    @MockBean
    private CustomerRepository customerRepository;


    @BeforeEach
    void setup() {
        when(mapper.map(any(LoanDTO.class), eq(Loan.class))).thenAnswer(invocation -> new Loan());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testGetAllLoans() throws Exception {
        Loan loan = new Loan();
        loan.setId(1L);
        LoanDTO dto = new LoanDTO();
        dto.setId(1L);

        when(service.getAll()).thenReturn(List.of(loan));
        when(mapper.map(loan, LoanDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/loans"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(1)));
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testGetLoanById_Found() throws Exception {
        Loan loan = new Loan();
        loan.setId(2L);
        Customer customer = new Customer();
        customer.setId(10L);
        loan.setCustomer(customer);

        LoanDTO dto = new LoanDTO();
        dto.setId(2L);
        dto.setCustomerId(10L);

        when(service.getById(2L)).thenReturn(loan);
        when(mapper.map(loan, LoanDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/loans/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(2)))
                .andExpect(jsonPath("$.customerId", is(10)));
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testGetLoanById_NotFound() throws Exception {
        when(service.getById(3L)).thenReturn(null);

        mockMvc.perform(get("/loans/3"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testCreateLoan() throws Exception {
        LoanDTO requestDto = new LoanDTO();
        requestDto.setType("Home");
        requestDto.setAmount(500000.0);
        requestDto.setInterestRate(8.5);
        requestDto.setTenureMonths(240);
        requestDto.setCustomerId(1L);

        Customer dummyCustomer = new Customer();
        dummyCustomer.setId(1L);

        Loan loan = new Loan();
        loan.setId(4L);

        Loan saved = new Loan();
        saved.setId(4L);

        LoanDTO responseDto = new LoanDTO();
        responseDto.setId(4L);

        Mockito.when(customerRepository.findById(1L)).thenReturn(java.util.Optional.of(dummyCustomer));
        Mockito.when(mapper.map(any(LoanDTO.class), eq(Loan.class))).thenReturn(loan);
        Mockito.when(service.save(any(Loan.class))).thenReturn(saved);
        Mockito.when(mapper.map(saved, LoanDTO.class)).thenReturn(responseDto);

        mockMvc.perform(post("/loans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDto))
                        .with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(4)));
    }


    @Test
    @WithMockUser(roles = {"EMPLOYEE"})
    void testUpdateLoan_Found() throws Exception {
        Loan existing = new Loan();
        existing.setId(5L);

        LoanDTO dto = new LoanDTO();
        dto.setAmount(600000.0);
        dto.setInterestRate(7.5);
        dto.setTenureMonths(180);
        dto.setCustomerId(1L);
        dto.setType("Updated Home");

        Loan loan = new Loan();
        loan.setId(5L);

        Loan updated = new Loan();
        updated.setId(5L);

        LoanDTO responseDto = new LoanDTO();
        responseDto.setId(5L);

        when(service.getById(5L)).thenReturn(existing);
        when(mapper.map(dto, Loan.class)).thenReturn(loan);
        when(service.save(loan)).thenReturn(updated);
        when(mapper.map(updated, LoanDTO.class)).thenReturn(responseDto);

        mockMvc.perform(put("/loans/5")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(5)));
    }

    @Test
    @WithMockUser(roles = {"EMPLOYEE"})
    void testUpdateLoan_NotFound() throws Exception {
        LoanDTO dto = new LoanDTO();
        dto.setAmount(700000.0);
        dto.setInterestRate(9.0);
        dto.setTenureMonths(360);
        dto.setCustomerId(2L);
        dto.setType("Car Loan");

        when(service.getById(6L)).thenReturn(null);

        mockMvc.perform(put("/loans/6")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testDeleteLoan() throws Exception {
        Mockito.doNothing().when(service).delete(7L);

        mockMvc.perform(delete("/loans/7")
                        .with(csrf()))
                .andExpect(status().isNoContent());
    }
}
