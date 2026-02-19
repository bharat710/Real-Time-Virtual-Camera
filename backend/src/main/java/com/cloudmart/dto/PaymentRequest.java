package com.cloudmart.dto;

public class PaymentRequest {
    private Long orderId;
    private String cardNumber;
    private String cvv;
    private String expiryDate;

    public PaymentRequest() {}

    public PaymentRequest(Long orderId, String cardNumber, String cvv, String expiryDate) {
        this.orderId = orderId;
        this.cardNumber = cardNumber;
        this.cvv = cvv;
        this.expiryDate = expiryDate;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public String getCardNumber() {
        return cardNumber;
    }

    public void setCardNumber(String cardNumber) {
        this.cardNumber = cardNumber;
    }

    public String getCvv() {
        return cvv;
    }

    public void setCvv(String cvv) {
        this.cvv = cvv;
    }

    public String getExpiryDate() {
        return expiryDate;
    }

    public void setExpiryDate(String expiryDate) {
        this.expiryDate = expiryDate;
    }
}
