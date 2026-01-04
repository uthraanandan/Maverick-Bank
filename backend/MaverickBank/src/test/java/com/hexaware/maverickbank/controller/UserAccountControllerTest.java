package com.hexaware.maverickbank.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexaware.maverickbank.dto.UserAccountDTO;
import com.hexaware.maverickbank.dto.UserRegistrationDTO;
import com.hexaware.maverickbank.model.Role;
import com.hexaware.maverickbank.model.UserAccount;
import com.hexaware.maverickbank.service.IUserAccountService;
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
import java.util.Optional;

import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(UserAccountController.class)
public class UserAccountControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IUserAccountService service;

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

        when(mapper.map(any(UserAccountDTO.class), eq(UserAccount.class)))
                .thenAnswer(invocation -> new UserAccount());


        when(mapper.map(any(UserAccount.class), eq(UserAccountDTO.class)))
                .thenAnswer(invocation -> {
                    UserAccount entity = invocation.getArgument(0);
                    UserAccountDTO dto = new UserAccountDTO();
                    dto.setId(entity.getId());
                    dto.setUsername(entity.getUsername());
                    dto.setRole(entity.getRole());
                    return dto;
                });
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void testGetAllUserAccounts() throws Exception {
        UserAccount user1 = new UserAccount();
        user1.setId(1L);
        user1.setUsername("user1");
        user1.setRole(Role.ROLE_CUSTOMER);

        UserAccountDTO dto1 = new UserAccountDTO();
        dto1.setId(1L);
        dto1.setUsername("user1");
        dto1.setRole(Role.ROLE_CUSTOMER);

        when(service.getAll()).thenReturn(List.of(user1));
        when(mapper.map(user1, UserAccountDTO.class)).thenReturn(dto1);

        mockMvc.perform(get("/user-accounts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[0].username", is("user1")))
                .andExpect(jsonPath("$[0].role", is("ROLE_CUSTOMER")));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void testGetUserByUsername_Found() throws Exception {
        UserAccount user = new UserAccount();
        user.setId(2L);
        user.setUsername("user2");
        user.setRole(Role.ROLE_EMPLOYEE);

        UserAccountDTO dto = new UserAccountDTO();
        dto.setId(2L);
        dto.setUsername("user2");
        dto.setRole(Role.ROLE_EMPLOYEE);

        when(service.getByUsername("user2")).thenReturn(Optional.of(user));
        when(mapper.map(user, UserAccountDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/user-accounts/user2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(2)))
                .andExpect(jsonPath("$.username", is("user2")))
                .andExpect(jsonPath("$.role", is("ROLE_EMPLOYEE")));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void testGetUserByUsername_NotFound() throws Exception {
        when(service.getByUsername("nonexistent")).thenReturn(Optional.empty());

        mockMvc.perform(get("/user-accounts/nonexistent"))
                .andExpect(status().isInternalServerError());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void testCreateUserAccount_Success() throws Exception {
        UserRegistrationDTO requestDto = new UserRegistrationDTO();
        requestDto.setUsername("newuser");
        requestDto.setPassword("StrongPass123");
        requestDto.setName("New User");
        requestDto.setRole(Role.ROLE_CUSTOMER);

        UserAccount userEntity = new UserAccount();
        userEntity.setUsername("newuser");
        userEntity.setRole(Role.ROLE_CUSTOMER);

        UserAccount savedUser = new UserAccount();
        savedUser.setId(3L);
        savedUser.setUsername("newuser");
        savedUser.setRole(Role.ROLE_CUSTOMER);

        UserAccountDTO responseDto = new UserAccountDTO();
        responseDto.setId(3L);
        responseDto.setUsername("newuser");
        responseDto.setRole(Role.ROLE_CUSTOMER);

        Mockito.when(service.registerUser(any(UserRegistrationDTO.class))).thenReturn(savedUser);
        Mockito.when(mapper.map(savedUser, UserAccountDTO.class)).thenReturn(responseDto);

        mockMvc.perform(post("/user-accounts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDto))
                        .with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(3)))
                .andExpect(jsonPath("$.username", is("newuser")))
                .andExpect(jsonPath("$.role", is("ROLE_CUSTOMER")));
    }


    @Test
    @WithMockUser(roles = "ADMIN")
    void testDeleteUserAccount() throws Exception {
        Mockito.doNothing().when(service).delete(4L);

        mockMvc.perform(delete("/user-accounts/4")
                        .with(csrf()))
                .andExpect(status().isOk());
    }
}
