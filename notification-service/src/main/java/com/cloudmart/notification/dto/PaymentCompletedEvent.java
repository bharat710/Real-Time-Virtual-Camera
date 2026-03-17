package com.cloudmart.notification.dto;

public class PaymentCompletedEvent {
    private Long orderId;
    private Double amountPaid;
    private String status;
    private Long timestamp;

    public PaymentCompletedEvent() {}

    public PaymentCompletedEvent(Long orderId, Double amountPaid, String status, Long timestamp) {
        this.orderId = orderId;
        this.amountPaid = amountPaid;
        this.status = status;
        this.timestamp = timestamp;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public Double getAmountPaid() {
        return amountPaid;
    }

    public void setAmountPaid(Double amountPaid) {
        this.amountPaid = amountPaid;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Long timestamp) {
        this.timestamp = timestamp;
    }
}
