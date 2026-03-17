package com.cloudmart.consumer;

import com.cloudmart.dto.PaymentCompletedEvent;
import com.cloudmart.model.Order;
import com.cloudmart.model.OrderStatus;
import com.cloudmart.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class OrderEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(OrderEventConsumer.class);
    private final OrderRepository orderRepository;

    public OrderEventConsumer(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @KafkaListener(topics = "payment.completed", groupId = "cloudmart-order-group")
    public void consume(PaymentCompletedEvent event) {
        log.info("[Order Service] Consumed payment event for order ID: {}", event.getOrderId());
        
        orderRepository.findById(event.getOrderId()).ifPresentOrElse(order -> {
            order.setStatus(OrderStatus.CONFIRMED);
            orderRepository.save(order);
            log.info("[Order Service] Order ID {} updated successfully to status CONFIRMED in MySQL", event.getOrderId());
        }, () -> {
            log.error("[Order Service] Order not found in database for ID: {}", event.getOrderId());
        });
    }
}
