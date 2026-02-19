package com.cloudmart.dto;

import java.util.List;

public class CheckoutRequest {
    private String shippingAddress;
    private List<CheckoutItemRequest> items;

    public CheckoutRequest() {}

    public CheckoutRequest(String shippingAddress, List<CheckoutItemRequest> items) {
        this.shippingAddress = shippingAddress;
        this.items = items;
    }

    public String getShippingAddress() {
        return shippingAddress;
    }

    public void setShippingAddress(String shippingAddress) {
        this.shippingAddress = shippingAddress;
    }

    public List<CheckoutItemRequest> getItems() {
        return items;
    }

    public void setItems(List<CheckoutItemRequest> items) {
        this.items = items;
    }
}
