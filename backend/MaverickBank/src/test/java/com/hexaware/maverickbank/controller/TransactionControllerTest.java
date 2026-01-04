package com.hexaware.maverickbank.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexaware.maverickbank.dto.TransactionDTO;
import com.hexaware.maverickbank.model.Account;
import com.hexaware.maverickbank.model.Transaction;
import com.hexaware.maverickbank.service.ITransactionService;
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

import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(TransactionController.class)
public class TransactionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ITransactionService service;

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
        when(mapper.map(any(TransactionDTO.class), eq(Transaction.class))).thenAnswer(invocation -> new Transaction());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void testGetAllTransactions() throws Exception {
        Transaction tx = new Transaction();
        tx.setId(1L);
        TransactionDTO dto = new TransactionDTO();
        dto.setId(1L);

        when(service.getAll()).thenReturn(List.of(tx));
        when(mapper.map(tx, TransactionDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/transactions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(1)));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void testGetTransactionById_Found() throws Exception {
        Transaction tx = new Transaction();
        tx.setId(2L);
        TransactionDTO dto = new TransactionDTO();
        dto.setId(2L);

        when(service.getById(2L)).thenReturn(tx);
        when(mapper.map(tx, TransactionDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/transactions/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(2)));
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void testGetTransactionById_NotFound() throws Exception {
        when(service.getById(3L)).thenReturn(null);

        mockMvc.perform(get("/transactions/3"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testGetMiniStatement() throws Exception {
        Transaction tx = new Transaction();
        tx.setId(5L);
        TransactionDTO dto = new TransactionDTO();
        dto.setId(5L);

        when(service.getMiniStatement(1L)).thenReturn(List.of(tx));
        when(mapper.map(tx, TransactionDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/transactions/account/1/mini-statement"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(5)));
    }

    @Test
    @WithMockUser(roles = "EMPLOYEE")
    void testUpdateTransaction_Found() throws Exception {
        Transaction existing = new Transaction();
        existing.setId(6L);

        TransactionDTO dto = new TransactionDTO();
        dto.setAmount(150.0);
        dto.setType("DEPOSIT");
        dto.setAccountId(1L);

        Transaction updated = new Transaction();
        updated.setId(6L);

        TransactionDTO responseDto = new TransactionDTO();
        responseDto.setId(6L);

        when(service.getById(6L)).thenReturn(existing);
        when(service.save(existing)).thenReturn(updated);
        when(mapper.map(updated, TransactionDTO.class)).thenReturn(responseDto);

        mockMvc.perform(put("/transactions/6")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(6)));
    }

    @Test
    @WithMockUser(roles = "EMPLOYEE")
    void testUpdateTransaction_NotFound() throws Exception {
        TransactionDTO dto = new TransactionDTO();
        dto.setAmount(150.0);
        dto.setType("DEPOSIT");
        dto.setAccountId(1L);

        when(service.getById(7L)).thenReturn(null);

        mockMvc.perform(put("/transactions/7")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void testDeleteTransaction() throws Exception {
        Mockito.doNothing().when(service).delete(8L);

        mockMvc.perform(delete("/transactions/8")
                        .with(csrf()))
                .andExpect(status().isOk());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void testCreateTransaction() throws Exception {
        TransactionDTO dto = new TransactionDTO();
        dto.setAmount(250.0);
        dto.setType("DEPOSIT");
        dto.setAccountId(1L);

        Transaction transaction = new Transaction();
        transaction.setId(10L);

        TransactionDTO responseDto = new TransactionDTO();
        responseDto.setId(10L);

        Mockito.when(service.performTransaction(
                        anyLong(), anyDouble(), anyString(), any()))
                .thenReturn(transaction);

        Mockito.when(mapper.map(transaction, TransactionDTO.class))
                .thenReturn(responseDto);

        mockMvc.perform(post("/transactions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(10)));
    }



    @Test
    @WithMockUser(roles = "CUSTOMER")
    void testCreateTransaction_BadRequest() throws Exception {
        TransactionDTO dto = new TransactionDTO();
        dto.setAmount(-10.0);
        dto.setType("INVALID_TYPE");
        dto.setAccountId(null);

        mockMvc.perform(post("/transactions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isBadRequest());
    }
}
