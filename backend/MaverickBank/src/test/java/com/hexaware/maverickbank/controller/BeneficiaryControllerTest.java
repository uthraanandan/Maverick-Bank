package com.hexaware.maverickbank.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexaware.maverickbank.dto.BeneficiaryDTO;
import com.hexaware.maverickbank.model.Beneficiary;
import com.hexaware.maverickbank.service.IBeneficiaryService;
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

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(BeneficiaryController.class)
@AutoConfigureMockMvc(addFilters = false)
class BeneficiaryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IBeneficiaryService service;

    @MockBean
    private ModelMapper mapper;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private com.hexaware.maverickbank.security.JwtUtil jwtUtil;

    @MockBean
    private com.hexaware.maverickbank.security.MyUserDetailsService myUserDetailsService;

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testGetAllBeneficiaries() throws Exception {
        Beneficiary ben = new Beneficiary();
        ben.setId(1L);
        ben.setBeneficiaryName("John Doe");
        BeneficiaryDTO dto = new BeneficiaryDTO();
        dto.setId(1L);
        dto.setBeneficiaryName("John Doe");

        Mockito.when(service.getAll()).thenReturn(List.of(ben));
        Mockito.when(mapper.map(ben, BeneficiaryDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/beneficiaries"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[0].beneficiaryName", is("John Doe")));
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testGetBeneficiaryById_Found() throws Exception {
        Beneficiary ben = new Beneficiary();
        ben.setId(2L);
        ben.setBeneficiaryName("Jane Smith");
        BeneficiaryDTO dto = new BeneficiaryDTO();
        dto.setId(2L);
        dto.setBeneficiaryName("Jane Smith");

        Mockito.when(service.getById(2L)).thenReturn(ben);
        Mockito.when(mapper.map(ben, BeneficiaryDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/beneficiaries/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(2)))
                .andExpect(jsonPath("$.beneficiaryName", is("Jane Smith")));
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testGetBeneficiaryById_NotFound() throws Exception {
        Mockito.when(service.getById(3L)).thenReturn(null);

        mockMvc.perform(get("/beneficiaries/3"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testCreateBeneficiary() throws Exception {
        Long customerId = 5L;
        BeneficiaryDTO requestDto = new BeneficiaryDTO();
        requestDto.setBeneficiaryName("New Beneficiary");
        // Add all required fields
        requestDto.setBeneficiaryAccountNumber("ABC12345");
        requestDto.setBankName("Test Bank");
        requestDto.setBranchName("Main Branch");
        requestDto.setIfscCode("IFSC12345");

        Beneficiary ben = new Beneficiary();
        ben.setId(5L);

        Beneficiary saved = new Beneficiary();
        saved.setId(5L);

        BeneficiaryDTO responseDto = new BeneficiaryDTO();
        responseDto.setId(5L);

        Mockito.when(service.addBeneficiaryForCustomer(eq(customerId), any(Beneficiary.class))).thenReturn(saved);
        Mockito.when(mapper.map(saved, BeneficiaryDTO.class)).thenReturn(responseDto);

        mockMvc.perform(post("/beneficiaries/customer/{customerId}", customerId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(5)));
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testUpdateBeneficiary_Found() throws Exception {
        Long customerId = 7L;
        Beneficiary existing = new Beneficiary();
        existing.setId(6L);

        BeneficiaryDTO dto = new BeneficiaryDTO();
        dto.setBeneficiaryName("Updated Beneficiary");
        dto.setBeneficiaryAccountNumber("ABC12345");
        dto.setBankName("Test Bank");
        dto.setBranchName("Main Branch");
        dto.setIfscCode("IFSC12345");
        dto.setCustomerId(customerId);

        Beneficiary ben = new Beneficiary();
        ben.setId(6L);

        Beneficiary updated = new Beneficiary();
        updated.setId(6L);

        BeneficiaryDTO responseDto = new BeneficiaryDTO();
        responseDto.setId(6L);

        Mockito.when(service.getById(6L)).thenReturn(existing);
        Mockito.when(mapper.map(dto, Beneficiary.class)).thenReturn(ben);
        Mockito.when(service.addBeneficiaryForCustomer(eq(customerId), any(Beneficiary.class))).thenReturn(updated);
        Mockito.when(mapper.map(updated, BeneficiaryDTO.class)).thenReturn(responseDto);

        mockMvc.perform(put("/beneficiaries/6")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(6)));
    }


    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testUpdateBeneficiary_NotFound() throws Exception {
        BeneficiaryDTO dto = new BeneficiaryDTO();
        dto.setBeneficiaryName("Doesn't Matter");
        dto.setBeneficiaryAccountNumber("ABC12345");
        dto.setBankName("Test Bank");
        dto.setBranchName("Main Branch");
        dto.setIfscCode("IFSC12345");
        dto.setCustomerId(1L);

        Mockito.when(service.getById(7L)).thenReturn(null);

        mockMvc.perform(put("/beneficiaries/7")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isNotFound());  // Now should get 404, not 400
    }


    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testDeleteBeneficiary_Found() throws Exception {
        Beneficiary existing = new Beneficiary();
        existing.setId(8L);

        Mockito.when(service.getById(8L)).thenReturn(existing);
        Mockito.doNothing().when(service).delete(8L);

        mockMvc.perform(delete("/beneficiaries/8"))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testDeleteBeneficiary_NotFound() throws Exception {
        Mockito.when(service.getById(9L)).thenReturn(null);

        mockMvc.perform(delete("/beneficiaries/9"))
                .andExpect(status().isNotFound());
    }
}
