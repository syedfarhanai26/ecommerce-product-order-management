package com.ecommerce.service;

import com.ecommerce.dto.CustomerRequest;
import com.ecommerce.dto.CustomerResponse;
import com.ecommerce.entity.Customer;
import com.ecommerce.exception.BusinessRuleException;
import com.ecommerce.exception.DuplicateResourceException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.mapper.EntityMapper;
import com.ecommerce.repository.CustomerRepository;
import com.ecommerce.repository.SalesOrderRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final SalesOrderRepository salesOrderRepository;
    private final EntityMapper mapper;

    public CustomerService(CustomerRepository customerRepository,
                           SalesOrderRepository salesOrderRepository,
                           EntityMapper mapper) {
        this.customerRepository = customerRepository;
        this.salesOrderRepository = salesOrderRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> getAllCustomers() {
        return customerRepository.findAll(Sort.by(Sort.Direction.ASC, "customerId")).stream()
                .map(mapper::toCustomerResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CustomerResponse getCustomerById(Long customerId) {
        return mapper.toCustomerResponse(findCustomerOrThrow(customerId));
    }

    @Transactional
    public CustomerResponse createCustomer(CustomerRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (customerRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException(
                    "Email \"" + request.email().trim() + "\" is already registered.",
                    Map.of("email", "Email address must be unique")
            );
        }

        Customer customer = new Customer(
                request.customerName().trim(),
                normalizedEmail,
                request.phone().trim(),
                request.address().trim()
        );
        return mapper.toCustomerResponse(customerRepository.save(customer));
    }

    @Transactional
    public CustomerResponse updateCustomer(Long customerId, CustomerRequest request) {
        Customer customer = findCustomerOrThrow(customerId);
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);

        if (customerRepository.existsByEmailIgnoreCaseAndCustomerIdNot(normalizedEmail, customerId)) {
            throw new DuplicateResourceException(
                    "Email \"" + request.email().trim() + "\" is already registered.",
                    Map.of("email", "Email address must be unique")
            );
        }

        customer.setCustomerName(request.customerName().trim());
        customer.setEmail(normalizedEmail);
        customer.setPhone(request.phone().trim());
        customer.setAddress(request.address().trim());

        return mapper.toCustomerResponse(customerRepository.save(customer));
    }

    /**
     * Rejects customer deletion when historical orders exist so order records stay intact.
     */
    @Transactional
    public void deleteCustomer(Long customerId) {
        Customer customer = findCustomerOrThrow(customerId);
        if (salesOrderRepository.existsByCustomerCustomerId(customerId)) {
            throw new BusinessRuleException(
                    HttpStatus.CONFLICT,
                    "Customer has existing orders and cannot be deleted."
            );
        }
        customerRepository.delete(customer);
    }

    private Customer findCustomerOrThrow(Long customerId) {
        return customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer #" + customerId + " was not found."));
    }
}
