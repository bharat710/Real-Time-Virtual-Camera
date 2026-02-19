package com.cloudmart.service;

import com.cloudmart.dto.CheckoutItemRequest;
import com.cloudmart.dto.CheckoutRequest;
import com.cloudmart.model.Order;
import com.cloudmart.model.OrderItem;
import com.cloudmart.model.OrderStatus;
import com.cloudmart.model.Product;
import com.cloudmart.repository.OrderRepository;
import com.cloudmart.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public Order placeOrder(Long userId, CheckoutRequest request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException("Error: Cannot place an order with empty items");
        }

        Order order = new Order();
        order.setUserId(userId);
        order.setShippingAddress(request.getShippingAddress());
        order.setStatus(OrderStatus.PLACED);
        order.setItems(new ArrayList<>());

        double totalAmount = 0.0;

        for (CheckoutItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException("Error: Product not found with id: " + itemReq.getProductId()));

            if (product.getStockQuantity() < itemReq.getQuantity()) {
                throw new IllegalArgumentException("Error: Insufficient stock for product: " + product.getName() 
                        + ". Available: " + product.getStockQuantity() + ", Requested: " + itemReq.getQuantity());
            }

            // Decrement inventory
            product.setStockQuantity(product.getStockQuantity() - itemReq.getQuantity());
            productRepository.save(product);

            // Create OrderItem
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProductId(product.getId());
            orderItem.setQuantity(itemReq.getQuantity());
            orderItem.setPrice(product.getPrice()); // Use DB price for integrity

            order.getItems().add(orderItem);
            totalAmount += product.getPrice() * itemReq.getQuantity();
        }

        order.setTotalAmount(totalAmount);
        return orderRepository.save(order);
    }
}
