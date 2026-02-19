package com.cloudmart.controller;

import com.cloudmart.dto.CheckoutRequest;
import com.cloudmart.dto.MessageResponse;
import com.cloudmart.dto.StatusUpdateRequest;
import com.cloudmart.model.Order;
import com.cloudmart.model.OrderStatus;
import com.cloudmart.model.User;
import com.cloudmart.repository.OrderRepository;
import com.cloudmart.repository.UserRepository;
import com.cloudmart.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderService orderService;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public OrderController(OrderService orderService, OrderRepository orderRepository, UserRepository userRepository) {
        this.orderService = orderService;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetails) {
            String email = ((UserDetails) principal).getUsername();
            return userRepository.findByEmail(email).orElse(null);
        }
        return null;
    }

    // --- Customer / User Endpoints ---

    @PostMapping("/api/orders/checkout")
    public ResponseEntity<?> checkout(@RequestBody CheckoutRequest request) {
        User user = getAuthenticatedUser();
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new MessageResponse("Error: Unauthorized access"));
        }

        try {
            Order order = orderService.placeOrder(user.getId(), request);
            return ResponseEntity.status(HttpStatus.CREATED).body(order);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(new MessageResponse(ex.getMessage()));
        }
    }

    @GetMapping("/api/orders/my-orders")
    public ResponseEntity<?> getMyOrders() {
        User user = getAuthenticatedUser();
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new MessageResponse("Error: Unauthorized access"));
        }

        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        return ResponseEntity.ok(orders);
    }

    // --- Admin Endpoints ---

    @GetMapping("/api/admin/orders")
    public ResponseEntity<List<Order>> getAdminOrders() {
        List<Order> orders = orderRepository.findAllByOrderByCreatedAtDesc();
        return ResponseEntity.ok(orders);
    }

    @PutMapping("/api/admin/orders/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestBody StatusUpdateRequest request) {
        return orderRepository.findById(id)
                .<ResponseEntity<?>>map(order -> {
                    try {
                        OrderStatus newStatus = OrderStatus.valueOf(request.getStatus().toUpperCase());
                        order.setStatus(newStatus);
                        Order updatedOrder = orderRepository.save(order);
                        return ResponseEntity.ok(updatedOrder);
                    } catch (IllegalArgumentException ex) {
                        return ResponseEntity.badRequest().body(new MessageResponse("Error: Invalid order status: " + request.getStatus()));
                    }
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new MessageResponse("Error: Order not found with id: " + id)));
    }
}
