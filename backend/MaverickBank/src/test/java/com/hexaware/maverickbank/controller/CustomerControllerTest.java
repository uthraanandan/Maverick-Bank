package com.hexaware.maverickbank.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hexaware.maverickbank.dto.CustomerDTO;
import com.hexaware.maverickbank.model.Customer;
import com.hexaware.maverickbank.model.UserAccount;
import com.hexaware.maverickbank.repository.UserAccountRepository;
import com.hexaware.maverickbank.service.ICustomerService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(CustomerController.class)
class CustomerControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ICustomerService service;

    @MockBean
    private ModelMapper mapper;

    @MockBean
    private com.hexaware.maverickbank.security.JwtUtil jwtUtil;

    @MockBean
    private com.hexaware.maverickbank.security.MyUserDetailsService myUserDetailsService;

    @Autowired
    private ObjectMapper objectMapper;
    @MockBean
    private UserAccountRepository userAccountRepo;


    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testGetAllCustomers_AsAdmin() throws Exception {
        Customer customer = new Customer();
        customer.setId(1L);
        CustomerDTO dto = new CustomerDTO();
        dto.setId(1L);

        Mockito.when(service.getAll()).thenReturn(List.of(customer));
        Mockito.when(mapper.map(customer, CustomerDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(1)));
    }

    @Test
    @WithMockUser(roles = {"EMPLOYEE"})
    void testGetAllCustomers_AsEmployee() throws Exception {
        Customer customer = new Customer();
        customer.setId(2L);
        CustomerDTO dto = new CustomerDTO();
        dto.setId(2L);

        Mockito.when(service.getAll()).thenReturn(List.of(customer));
        Mockito.when(mapper.map(customer, CustomerDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id", is(2)));
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testGetById_Found_AsCustomer() throws Exception {
        Customer customer = new Customer();
        customer.setId(3L);
        CustomerDTO dto = new CustomerDTO();
        dto.setId(3L);

        Mockito.when(service.getById(3L)).thenReturn(customer);
        Mockito.when(mapper.map(customer, CustomerDTO.class)).thenReturn(dto);

        mockMvc.perform(get("/customers/3"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(3)));
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testGetById_NotFound() throws Exception {
        Mockito.when(service.getById(4L)).thenReturn(null);

        mockMvc.perform(get("/customers/4"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testCreateCustomer() throws Exception {
        CustomerDTO requestDto = new CustomerDTO();
        requestDto.setName("John Doe");
        requestDto.setGender("Male");
        requestDto.setContactNumber("9876543210");
        requestDto.setAddress("123 Main Street");
        requestDto.setDateOfBirth(LocalDate.of(1985, 1, 1));
        requestDto.setAadharNumber("123456789012");
        requestDto.setPanNumber("ABCDE1234F");
        requestDto.setUsername("johndoe");

        Customer customer = new Customer();
        customer.setId(5L);

        Customer saved = new Customer();
        saved.setId(5L);

        CustomerDTO responseDto = new CustomerDTO();
        responseDto.setId(5L);

        UserAccount dummyUserAccount = new UserAccount();
        dummyUserAccount.setId(1L);
        dummyUserAccount.setUsername("johndoe");

        Mockito.when(userAccountRepo.findByUsername("johndoe")).thenReturn(Optional.of(dummyUserAccount));

        Mockito.when(mapper.map(any(CustomerDTO.class), eq(Customer.class))).thenReturn(customer);
        Mockito.when(service.save(any(Customer.class))).thenReturn(saved);
        Mockito.when(mapper.map(saved, CustomerDTO.class)).thenReturn(responseDto);

        mockMvc.perform(post("/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestDto))
                        .with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(5)));
    }


    @Test
    @WithMockUser(roles = {"EMPLOYEE"})
    void testUpdateCustomer_Found() throws Exception {
        Customer existing = new Customer();
        existing.setId(6L);

        CustomerDTO dto = new CustomerDTO();
        dto.setName("Updated Name");
        dto.setGender("Female");
        dto.setContactNumber("9876543211");
        dto.setAddress("456 Updated Street");
        dto.setDateOfBirth(LocalDate.of(1990, 2, 2));
        dto.setAadharNumber("987654321098");
        dto.setPanNumber("ZYXWV9876Q");
        dto.setUsername("updateduser");

        Customer customer = new Customer();
        customer.setId(6L);

        Customer updated = new Customer();
        updated.setId(6L);

        CustomerDTO responseDto = new CustomerDTO();
        responseDto.setId(6L);

        Mockito.when(service.getById(6L)).thenReturn(existing);
        Mockito.when(mapper.map(dto, Customer.class)).thenReturn(customer);
        Mockito.when(service.save(customer)).thenReturn(updated);
        Mockito.when(mapper.map(updated, CustomerDTO.class)).thenReturn(responseDto);

        mockMvc.perform(put("/customers/6")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(6)));
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testUpdateCustomer_NotFound() throws Exception {
        CustomerDTO dto = new CustomerDTO();
        dto.setName("Doesn't Matter");
        dto.setGender("Male");
        dto.setContactNumber("9999999999");
        dto.setAddress("789 Unknown Street");
        dto.setDateOfBirth(LocalDate.of(1970, 1, 1));
        dto.setAadharNumber("111122223333");
        dto.setPanNumber("LMNOP1234Q");
        dto.setUsername("unknownuser");

        Mockito.when(service.getById(7L)).thenReturn(null);
        Mockito.when(mapper.map(dto, Customer.class)).thenReturn(new Customer()); // <--- Add this

        mockMvc.perform(put("/customers/7")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto))
                        .with(csrf()))
                .andExpect(status().isNotFound());
    }


    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testDeleteCustomer_Found() throws Exception {
        Customer existing = new Customer();
        existing.setId(8L);

        Mockito.when(service.getById(8L)).thenReturn(existing);
        Mockito.doNothing().when(service).delete(8L);

        mockMvc.perform(delete("/customers/8")
                        .with(csrf()))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser(roles = {"CUSTOMER"})
    void testDeleteCustomer_Found_AsCustomer() throws Exception {
        Customer existing = new Customer();
        existing.setId(9L);

        Mockito.when(service.getById(9L)).thenReturn(existing);
        Mockito.doNothing().when(service).delete(9L);

        mockMvc.perform(delete("/customers/9")
                        .with(csrf()))
                .andExpect(status().isNoContent());
    }

    @Test
    @WithMockUser(roles = {"ADMIN"})
    void testDeleteCustomer_NotFound() throws Exception {
        Mockito.when(service.getById(10L)).thenReturn(null);
        Mockito.doThrow(new IllegalArgumentException("Customer not found")).when(service).delete(10L);

        mockMvc.perform(delete("/customers/10").with(csrf()))
                .andExpect(status().isNotFound());
    }

}
