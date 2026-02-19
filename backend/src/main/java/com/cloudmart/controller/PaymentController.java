package com.cloudmart.controller;

import com.cloudmart.dto.MessageResponse;
import com.cloudmart.dto.PaymentRequest;
import com.cloudmart.model.Order;
import com.cloudmart.model.OrderStatus;
import com.cloudmart.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final OrderRepository orderRepository;

    public PaymentController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @PostMapping("/charge")
    public ResponseEntity<?> chargePayment(@RequestBody PaymentRequest request) {
        if (request.getOrderId() == null) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Order ID is required"));
        }

        return orderRepository.findById(request.getOrderId())
                .<ResponseEntity<?>>map(order -> {
                    // Update status to PAID
                    order.setStatus(OrderStatus.PAID);
                    orderRepository.save(order);
                    return ResponseEntity.ok(new MessageResponse("Payment of $" + order.getTotalAmount() 
                            + " processed successfully. Transaction ID: TXN-" + System.currentTimeMillis()));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new MessageResponse("Error: Order not found with id: " + request.getOrderId())));
    }
}
