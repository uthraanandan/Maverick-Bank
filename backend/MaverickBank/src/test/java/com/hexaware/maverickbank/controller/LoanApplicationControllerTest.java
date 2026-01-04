package com.hexaware.maverickbank.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexaware.maverickbank.dto.LoanApplicationDTO;
import com.hexaware.maverickbank.model.Customer;
import com.hexaware.maverickbank.model.Loan;
import com.hexaware.maverickbank.model.LoanApplication;
import com.hexaware.maverickbank.service.ILoanApplicationService;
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

import java.util.Date;
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(LoanApplicationController.class)
class LoanApplicationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ILoanApplicationService service;

    @MockBean
    private ModelMapper mapper;

    @MockBean
    private com.hexaware.maverickbank.security.JwtUtil jwtUtil;

    @MockBean
    private com.hexaware.maverickbank.security.MyUserDetailsService myUserDetailsService;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void setup() {
        Mockito.when(mapper.map(any(LoanApplicationDTO.class), eq(LoanApplication.class)))
                .thenAnswer(invocation -> new LoanApplication());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testGetAllLoanApplications() throws Exception {
        LoanApplication application = new LoanApplication();
        application.setId(1L);
        LoanApplicationDTO dto = new LoanApplicationDTO();
        dto.setId(1L);

        Mockito.when(service.getAll()).thenReturn(List.of(application));
        Mockito.when(mapper.map(application, LoanApplicationDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/loan-applications"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(1)));
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testGetById_Found() throws Exception {
        LoanApplication application = new LoanApplication();
        application.setId(2L);
        Customer customer = new Customer();
        customer.setId(10L);
        application.setCustomer(customer);
        Loan loan = new Loan();
        loan.setId(20L);
        application.setLoan(loan);

        LoanApplicationDTO dto = new LoanApplicationDTO();
        dto.setId(2L);
        dto.setCustomerId(10L);
        dto.setLoanId(20L);

        Mockito.when(service.getById(2L)).thenReturn(application);
        Mockito.when(mapper.map(application, LoanApplicationDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/loan-applications/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(2)))
                .andExpect(jsonPath("$.customerId", is(10)))
                .andExpect(jsonPath("$.loanId", is(20)));
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testGetById_NotFound() throws Exception {
        Mockito.when(service.getById(3L)).thenReturn(null);

        mockMvc.perform(get("/loan-applications/3"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testCreateLoanApplication() throws Exception {
        LoanApplicationDTO dto = new LoanApplicationDTO();
        dto.setCustomerId(1L);
        dto.setRequestedAmount(10000.0);
        dto.setPurpose("Home Renovation");
        dto.setLoanId(2L);

        LoanApplication savedApplication = new LoanApplication();
        savedApplication.setId(5L);

        LoanApplicationDTO responseDto = new LoanApplicationDTO();
        responseDto.setId(5L);

        Mockito.when(service.save(any(LoanApplication.class))).thenReturn(savedApplication);
        Mockito.when(mapper.map(savedApplication, LoanApplicationDTO.class)).thenReturn(responseDto);

        mockMvc.perform(post("/loan-applications")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(5)));
    }

    @Test
    @WithMockUser(roles = {"EMPLOYEE"})
    void testApproveLoanApplication() throws Exception {
        LoanApplication application = new LoanApplication();
        application.setId(5L);
        application.setStatus("PENDING");

        LoanApplication approved = new LoanApplication();
        approved.setId(5L);
        approved.setStatus("APPROVED");

        LoanApplicationDTO responseDto = new LoanApplicationDTO();
        responseDto.setId(5L);
        responseDto.setStatus("APPROVED");

        Mockito.when(service.getById(5L)).thenReturn(application);
        Mockito.when(service.save(application)).thenReturn(approved);
        Mockito.when(mapper.map(approved, LoanApplicationDTO.class)).thenReturn(responseDto);

        mockMvc.perform(put("/loan-applications/5/approve")
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("APPROVED")));
    }

    @Test
    @WithMockUser(roles = {"EMPLOYEE"})
    void testRejectLoanApplication() throws Exception {
        LoanApplication application = new LoanApplication();
        application.setId(6L);
        application.setStatus("PENDING");

        LoanApplication rejected = new LoanApplication();
        rejected.setId(6L);
        rejected.setStatus("REJECTED");

        LoanApplicationDTO responseDto = new LoanApplicationDTO();
        responseDto.setId(6L);
        responseDto.setStatus("REJECTED");

        Mockito.when(service.getById(6L)).thenReturn(application);
        Mockito.when(service.save(application)).thenReturn(rejected);
        Mockito.when(mapper.map(rejected, LoanApplicationDTO.class)).thenReturn(responseDto);

        mockMvc.perform(put("/loan-applications/6/reject")
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("REJECTED")));
    }

    @Test
    @WithMockUser(roles = {"ADMIN", "EMPLOYEE"})
    void testUpdateLoanApplication_Found() throws Exception {
        LoanApplicationDTO dto = new LoanApplicationDTO();
        dto.setRequestedAmount(20000.0);
        dto.setPurpose("Home Renovation");
        dto.setCustomerId(1L);
        dto.setLoanId(2L);
        dto.setStatus("PENDING");
        dto.setApplicationDate(new Date());

        LoanApplication existing = new LoanApplication();
        existing.setId(7L);

        LoanApplication updated = new LoanApplication();
        updated.setId(7L);

        LoanApplicationDTO responseDto = new LoanApplicationDTO();
        responseDto.setId(7L);

        Mockito.when(service.getById(7L)).thenReturn(existing);
        Mockito.when(service.save(existing)).thenReturn(updated);
        Mockito.when(mapper.map(updated, LoanApplicationDTO.class)).thenReturn(responseDto);

        mockMvc.perform(put("/loan-applications/7")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(7)));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testUpdateLoanApplication_NotFound() throws Exception {
        LoanApplicationDTO dto = new LoanApplicationDTO();
        dto.setRequestedAmount(30000.0);
        dto.setPurpose("Home Renovation");
        dto.setCustomerId(1L);
        dto.setLoanId(2L);

        Mockito.when(service.getById(8L)).thenReturn(null);

        mockMvc.perform(put("/loan-applications/8")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testDeleteLoanApplication() throws Exception {
        Mockito.doNothing().when(service).delete(9L);

        mockMvc.perform(delete("/loan-applications/9")
                        .with(csrf()))
                .andExpect(status().isNoContent());
    }
}
