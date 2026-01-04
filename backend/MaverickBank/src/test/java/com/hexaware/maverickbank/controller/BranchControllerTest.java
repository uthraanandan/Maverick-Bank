package com.hexaware.maverickbank.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexaware.maverickbank.dto.BranchDTO;
import com.hexaware.maverickbank.model.Branch;
import com.hexaware.maverickbank.repository.BranchRepository;
import com.hexaware.maverickbank.service.IBranchService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(BranchController.class)
class BranchControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IBranchService service;

    @MockBean
    private ModelMapper mapper;

    @MockBean
    private com.hexaware.maverickbank.security.JwtUtil jwtUtil;

    @MockBean
    private com.hexaware.maverickbank.security.MyUserDetailsService myUserDetailsService;

    @Autowired
    private ObjectMapper objectMapper;
    @MockBean
    private BranchRepository branchRepository;


    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testGetAllBranches_Admin() throws Exception {
        Branch branch = new Branch();
        branch.setId(1L);
        branch.setBranchName("Main Branch");
        BranchDTO dto = new BranchDTO();
        dto.setId(1L);
        dto.setBranchName("Main Branch");

        Mockito.when(service.getAll()).thenReturn(List.of(branch));
        Mockito.when(mapper.map(branch, BranchDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/branches"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[0].branchName", is("Main Branch")));
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testGetAllBranches_Customer() throws Exception {
        Branch branch = new Branch();
        branch.setId(2L);
        branch.setBranchName("Branch 2");
        BranchDTO dto = new BranchDTO();
        dto.setId(2L);
        dto.setBranchName("Branch 2");

        Mockito.when(service.getAll()).thenReturn(List.of(branch));
        Mockito.when(mapper.map(branch, BranchDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/branches"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(2)))
                .andExpect(jsonPath("$[0].branchName", is("Branch 2")));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testGetById_Found() throws Exception {
        Branch branch = new Branch();
        branch.setId(3L);
        branch.setBranchName("Branch 3");
        BranchDTO dto = new BranchDTO();
        dto.setId(3L);
        dto.setBranchName("Branch 3");

        Mockito.when(service.getById(3L)).thenReturn(branch);
        Mockito.when(mapper.map(branch, BranchDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/branches/3"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(3)))
                .andExpect(jsonPath("$.branchName", is("Branch 3")));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testGetById_NotFound() throws Exception {
        Mockito.when(service.getById(4L)).thenReturn(null);

        mockMvc.perform(get("/branches/4"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testCreateBranch() throws Exception {
        BranchDTO requestDto = new BranchDTO();
        requestDto.setBranchName("New Branch");
        requestDto.setBranchCode("NB001");
        requestDto.setAddress("123 New Street");
        requestDto.setBankName("Test Bank");

        Branch branch = new Branch();
        branch.setId(5L);

        Branch saved = new Branch();
        saved.setId(5L);

        BranchDTO responseDto = new BranchDTO();
        responseDto.setId(5L);

        Mockito.when(mapper.map(any(BranchDTO.class), eq(Branch.class))).thenReturn(branch);
        Mockito.when(service.save(any(Branch.class))).thenReturn(saved);
        Mockito.when(mapper.map(saved, BranchDTO.class)).thenReturn(responseDto);

        mockMvc.perform(post("/branches")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDto))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(5)));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testUpdateBranch_Found() throws Exception {
        Branch existing = new Branch();
        existing.setId(6L);

        BranchDTO dto = new BranchDTO();
        dto.setBranchName("Updated Branch");
        dto.setBranchCode("UB123");
        dto.setAddress("456 Updated Ave");
        dto.setBankName("Updated Bank");

        Branch branch = new Branch();
        branch.setId(6L);

        Branch updated = new Branch();
        updated.setId(6L);

        BranchDTO responseDto = new BranchDTO();
        responseDto.setId(6L);

        Mockito.when(service.getById(6L)).thenReturn(existing);
        Mockito.when(mapper.map(dto, Branch.class)).thenReturn(branch);
        Mockito.when(service.save(branch)).thenReturn(updated);
        Mockito.when(mapper.map(updated, BranchDTO.class)).thenReturn(responseDto);

        mockMvc.perform(put("/branches/6")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(6)));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testUpdateBranch_NotFound() throws Exception {
        BranchDTO dto = new BranchDTO();
        dto.setBranchName("Doesn't Matter");
        dto.setBranchCode("DM999");
        dto.setAddress("789 Nowhere");
        dto.setBankName("Nowhere Bank");

        Mockito.when(service.getById(7L)).thenReturn(null);

        mockMvc.perform(put("/branches/7")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isNotFound());
    }
    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testDeleteBranch_Found() throws Exception {
        Branch existing = new Branch();
        existing.setId(8L);
        existing.setEmployees(new ArrayList<>());

        Mockito.when(branchRepository.findById(8L)).thenReturn(Optional.of(existing));
        Mockito.doNothing().when(service).delete(8L);

        mockMvc.perform(delete("/branches/8").with(csrf()))
                .andExpect(status().isOk());
    }



    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testDeleteBranch_NotFound() throws Exception {
        Mockito.when(service.getById(9L)).thenReturn(null);

        mockMvc.perform(delete("/branches/9")
                        .with(csrf()))
                .andExpect(status().isNotFound());
    }
}
