package com.bookhaven.storefront.clients.orders;

public record OrderConfirmationDTO(String orderNumber, OrderStatus status) {}
