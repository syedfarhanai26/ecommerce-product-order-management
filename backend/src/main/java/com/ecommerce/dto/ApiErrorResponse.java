package com.ecommerce.dto;

import java.time.Instant;
import java.util.Map;

/**
 * Standard error response matching the Angular frontend's ApiErrorPayload model.
 */
public record ApiErrorResponse(
        Instant timestamp,
        int status,
        String error,
        String message,
        Map<String, String> fieldErrors
) {
}
