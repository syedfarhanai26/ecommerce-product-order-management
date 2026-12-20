package com.ecommerce.enumeration;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class OrderStatusTest {

    private static final Map<OrderStatus, Set<OrderStatus>> EXPECTED_TRANSITIONS = new EnumMap<>(OrderStatus.class);

    static {
        EXPECTED_TRANSITIONS.put(OrderStatus.PENDING, EnumSet.of(OrderStatus.CONFIRMED, OrderStatus.CANCELLED));
        EXPECTED_TRANSITIONS.put(OrderStatus.CONFIRMED, EnumSet.of(OrderStatus.PROCESSING, OrderStatus.CANCELLED));
        EXPECTED_TRANSITIONS.put(OrderStatus.PROCESSING, EnumSet.of(OrderStatus.SHIPPED, OrderStatus.CANCELLED));
        EXPECTED_TRANSITIONS.put(OrderStatus.SHIPPED, EnumSet.of(OrderStatus.DELIVERED));
        EXPECTED_TRANSITIONS.put(OrderStatus.DELIVERED, EnumSet.noneOf(OrderStatus.class));
        EXPECTED_TRANSITIONS.put(OrderStatus.CANCELLED, EnumSet.noneOf(OrderStatus.class));
    }

    @Test
    void transitionMatrixMatchesBusinessRulesForAllPairs() {
        for (OrderStatus from : OrderStatus.values()) {
            Set<OrderStatus> expectedAllowed = EXPECTED_TRANSITIONS.get(from);
            assertThat(from.allowedNextStatuses()).containsExactlyInAnyOrderElementsOf(expectedAllowed);

            for (OrderStatus to : OrderStatus.values()) {
                boolean expected = expectedAllowed.contains(to);
                assertThat(from.canTransitionTo(to))
                        .as("Transition %s -> %s", from, to)
                        .isEqualTo(expected);
            }
        }
    }

    @ParameterizedTest
    @EnumSource(OrderStatus.class)
    void transitionToNullIsAlwaysRejected(OrderStatus from) {
        assertThat(from.canTransitionTo(null)).isFalse();
    }

    @Test
    void terminalStatusesHaveNoOutgoingTransitions() {
        assertThat(OrderStatus.DELIVERED.allowedNextStatuses()).isEmpty();
        assertThat(OrderStatus.CANCELLED.allowedNextStatuses()).isEmpty();
    }
}
