package com.cloudmart.controller;

import com.cloudmart.dto.MessageResponse;
import com.cloudmart.dto.PaymentCompletedEvent;
import com.cloudmart.dto.PaymentRequest;
import com.cloudmart.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final OrderRepository orderRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public PaymentController(OrderRepository orderRepository, KafkaTemplate<String, Object> kafkaTemplate) {
        this.orderRepository = orderRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    @PostMapping("/charge")
    public ResponseEntity<?> chargePayment(@RequestBody PaymentRequest request) {
        if (request.getOrderId() == null) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Order ID is required"));
        }

        return orderRepository.findById(request.getOrderId())
                .<ResponseEntity<?>>map(order -> {
                    // Create and publish Payment Completed Event asynchronously
                    PaymentCompletedEvent event = new PaymentCompletedEvent(
                            order.getId(),
                            order.getTotalAmount(),
                            "SUCCESS",
                            System.currentTimeMillis()
                    );
                    
                    kafkaTemplate.send("payment.completed", String.valueOf(order.getId()), event);

                    return ResponseEntity.ok(new MessageResponse("Payment of $" + order.getTotalAmount() 
                            + " initiated successfully. Transaction event published to Kafka."));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new MessageResponse("Error: Order not found with id: " + request.getOrderId())));
    }
}
