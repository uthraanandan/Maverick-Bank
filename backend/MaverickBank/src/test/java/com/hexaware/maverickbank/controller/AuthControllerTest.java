package com.hexaware.maverickbank.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexaware.maverickbank.dto.LoginRequestDTO;
import com.hexaware.maverickbank.dto.UserRegistrationDTO;
import com.hexaware.maverickbank.model.Role;
import com.hexaware.maverickbank.model.UserAccount;
import com.hexaware.maverickbank.security.JwtUtil;
import com.hexaware.maverickbank.service.IAuthService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;
import java.util.Optional;

import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AuthController.class)
public class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private IAuthService authService;

    @MockBean
    private JwtUtil jwtUtil;

    @MockBean
    private BCryptPasswordEncoder encoder;

    @MockBean
    private ModelMapper mapper;

    @Autowired
    private ObjectMapper objectMapper;
    @MockBean
    private com.hexaware.maverickbank.security.MyUserDetailsService myUserDetailsService;



    @Test
    @WithMockUser
    void testLogin_Success() throws Exception {
        LoginRequestDTO requestDTO = new LoginRequestDTO();
        requestDTO.setUsername("testuser");
        requestDTO.setPassword("password");
        UserAccount mockUser = new UserAccount();
        mockUser.setUsername("testuser");
        mockUser.setPassword("encodedPassword");
        mockUser.setRole(Role.ROLE_CUSTOMER);

        Mockito.when(authService.getByUsername("testuser")).thenReturn(Optional.of(mockUser));
        Mockito.when(encoder.matches("password", "encodedPassword")).thenReturn(true);
        Mockito.when(jwtUtil.generateToken(eq("testuser"), any())).thenReturn("test-jwt-token");

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDTO))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", is("test-jwt-token")))
                .andExpect(jsonPath("$.role", is("ROLE_CUSTOMER")));
    }


    @Test
    @WithMockUser
    void testLogin_UserNotFound() throws Exception {
        LoginRequestDTO requestDTO = new LoginRequestDTO();
        requestDTO.setUsername("unknownuser");
        requestDTO.setPassword("password");

        Mockito.when(authService.getByUsername("unknownuser")).thenReturn(Optional.empty());

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDTO))
                        .with(csrf()))
                .andExpect(status().isInternalServerError());
    }


}

