package com.hexaware.maverickbank.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexaware.maverickbank.dto.AccountDTO;
import com.hexaware.maverickbank.dto.ApproveResponseDTO;
import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.repository.AccountRepository;
import com.hexaware.maverickbank.service.IAccountService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AccountController.class)
@AutoConfigureMockMvc(addFilters = false)

class AccountControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IAccountService service;
    @MockBean
    private ModelMapper mapper;
    @MockBean
    private AccountRepository accountRepo;
    @MockBean
    private com.hexaware.maverickbank.security.JwtUtil jwtUtil;
    @MockBean
    private com.hexaware.maverickbank.security.MyUserDetailsService myUserDetailsService;



    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testGetAllAccounts() throws Exception {
        Account account = new Account();
        account.setId(1L); account.setAccountType("SAVINGS");
        account.setAccountNumber("12345678"); account.setBalance(999.9);
        account.setIfscCode("IFSC001"); account.setBranchName("Main Branch");
        account.setStatus("ACTIVE");
        AccountDTO dto = new AccountDTO();
        dto.setId(1L); dto.setAccountType("SAVINGS");
        dto.setAccountNumber("12345678"); dto.setBalance(999.9);
        dto.setIfscCode("IFSC001"); dto.setBranchName("Main Branch");
        dto.setStatus("ACTIVE");

        Mockito.when(service.getAll()).thenReturn(List.of(account));
        Mockito.when(mapper.map(account, AccountDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[0].accountType", is("SAVINGS")))
                .andExpect(jsonPath("$[0].status", is("ACTIVE")));

    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testGetAccountById_Found() throws Exception {
        Account account = new Account();
        account.setId(2L); account.setAccountType("CURRENT");
        AccountDTO dto = new AccountDTO();
        dto.setId(2L); dto.setAccountType("CURRENT");

        Mockito.when(service.getById(2L)).thenReturn(account);
        Mockito.when(mapper.map(account, AccountDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/accounts/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(2)))
                .andExpect(jsonPath("$.accountType", is("CURRENT")));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testGetAccountById_NotFound() throws Exception {
        Mockito.when(service.getById(3L)).thenReturn(null);

        mockMvc.perform(get("/accounts/3"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testOpenAccount() throws Exception {
        AccountDTO requestDto = new AccountDTO();
        requestDto.setAccountType("SAVINGS"); requestDto.setCustomerId(5L);
        Account account = new Account(); account.setId(10L);
        Account saved = new Account(); saved.setId(10L);
        AccountDTO responseDto = new AccountDTO();
        responseDto.setId(10L); responseDto.setAccountType("SAVINGS");

        Mockito.when(mapper.map(any(AccountDTO.class), eq(Account.class))).thenReturn(account);
        Mockito.when(service.openAccount(any(Account.class), eq(5L))).thenReturn(saved);
        Mockito.when(mapper.map(saved, AccountDTO.class)).thenReturn(responseDto);

        mockMvc.perform(post("/accounts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(10)))
                .andExpect(jsonPath("$.accountType", is("SAVINGS")));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testUpdateAccount() throws Exception {
        AccountDTO dto = new AccountDTO();
        dto.setId(8L); dto.setAccountType("CURRENT"); dto.setStatus("ACTIVE");
        Account account = new Account(); account.setId(8L); account.setAccountType("CURRENT"); account.setStatus("ACTIVE");

        Mockito.when(mapper.map(any(AccountDTO.class), eq(Account.class))).thenReturn(account);
        Mockito.when(service.save(any(Account.class))).thenReturn(account);
        Mockito.when(mapper.map(account, AccountDTO.class)).thenReturn(dto);

        mockMvc.perform(put("/accounts/8")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(8)))
                .andExpect(jsonPath("$.accountType", is("CURRENT")))
                .andExpect(jsonPath("$.status", is("ACTIVE")));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testDeleteAccount() throws Exception {
        Mockito.doNothing().when(service).delete(4L);

        mockMvc.perform(delete("/accounts/4"))
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(roles = {"EMPLOYEE"})
    void testApproveAccount() throws Exception {
        Account account = new Account(); account.setId(6L); account.setStatus("APPROVED");
        AccountDTO dto = new AccountDTO(); dto.setId(6L); dto.setStatus("APPROVED");

        Mockito.doNothing().when(service).approveAccount(6L);
        Mockito.when(service.getById(6L)).thenReturn(account);
        Mockito.when(mapper.map(account, AccountDTO.class)).thenReturn(dto);

        mockMvc.perform(put("/accounts/6/approve"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Account approved successfully!")))
                .andExpect(jsonPath("$.account.id", is(6)))
                .andExpect(jsonPath("$.account.status", is("APPROVED")));
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testGetBalance() throws Exception {
        Account account = new Account();
        account.setId(7L); account.setBalance(1000.0);
        Mockito.when(accountRepo.findById(7L)).thenReturn(Optional.of(account));

        mockMvc.perform(get("/accounts/7/balance"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accountId", is(7)))
                .andExpect(jsonPath("$.balance", is(1000.0)));
    }
}
