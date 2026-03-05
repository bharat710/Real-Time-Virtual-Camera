package com.cloudmart.controller;

import com.cloudmart.dto.Cart;
import com.cloudmart.dto.MessageResponse;
import com.cloudmart.model.User;
import com.cloudmart.repository.UserRepository;
import com.cloudmart.service.CartService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*")
public class CartController {

    private final CartService cartService;
    private final UserRepository userRepository;

    public CartController(CartService cartService, UserRepository userRepository) {
        this.cartService = cartService;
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

    @GetMapping
    public ResponseEntity<?> getCart() {
        User user = getAuthenticatedUser();
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new MessageResponse("Error: Unauthorized access"));
        }
        Cart cart = cartService.getCart(user.getId());
        return ResponseEntity.ok(cart);
    }

    @PostMapping
    public ResponseEntity<?> updateCart(@RequestBody Cart cart) {
        User user = getAuthenticatedUser();
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new MessageResponse("Error: Unauthorized access"));
        }
        cartService.saveCart(user.getId(), cart);
        return ResponseEntity.ok(new MessageResponse("Cart updated successfully"));
    }

    @DeleteMapping
    public ResponseEntity<?> clearCart() {
        User user = getAuthenticatedUser();
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new MessageResponse("Error: Unauthorized access"));
        }
        cartService.clearCart(user.getId());
        return ResponseEntity.ok(new MessageResponse("Cart cleared successfully"));
    }
}
