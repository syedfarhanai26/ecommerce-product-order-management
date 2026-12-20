package com.ecommerce.exception;

import org.springframework.http.HttpStatus;

import java.util.Map;

public class BusinessRuleException extends RuntimeException {

    private final HttpStatus status;
    private final Map<String, String> fieldErrors;

    public BusinessRuleException(String message) {
        this(HttpStatus.BAD_REQUEST, message, Map.of());
    }

    public BusinessRuleException(HttpStatus status, String message) {
        this(status, message, Map.of());
    }

    public BusinessRuleException(HttpStatus status, String message, Map<String, String> fieldErrors) {
        super(message);
        this.status = status;
        this.fieldErrors = fieldErrors == null ? Map.of() : fieldErrors;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public Map<String, String> getFieldErrors() {
        return fieldErrors;
    }
}
