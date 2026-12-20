package com.ecommerce.exception;

import java.util.Map;

public class InsufficientStockException extends RuntimeException {

    private final Map<String, String> fieldErrors;

    public InsufficientStockException(String message, Map<String, String> fieldErrors) {
        super(message);
        this.fieldErrors = fieldErrors == null ? Map.of() : fieldErrors;
    }

    public Map<String, String> getFieldErrors() {
        return fieldErrors;
    }
}
