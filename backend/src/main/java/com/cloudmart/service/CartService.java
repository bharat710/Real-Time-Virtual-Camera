package com.cloudmart.service;

import com.cloudmart.dto.Cart;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.concurrent.TimeUnit;

@Service
public class CartService {

    private final RedisTemplate<String, Object> redisTemplate;
    private static final String CART_KEY_PREFIX = "cart:";
    private static final long CART_TTL_DAYS = 30;

    public CartService(RedisTemplate<String, Object> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    private String getCartKey(Long userId) {
        return CART_KEY_PREFIX + userId;
    }

    public Cart getCart(Long userId) {
        String key = getCartKey(userId);
        Cart cart = (Cart) redisTemplate.opsForValue().get(key);
        if (cart == null) {
            cart = new Cart(userId, new ArrayList<>());
        }
        return cart;
    }

    public void saveCart(Long userId, Cart cart) {
        String key = getCartKey(userId);
        cart.setUserId(userId);
        redisTemplate.opsForValue().set(key, cart, CART_TTL_DAYS, TimeUnit.DAYS);
    }

    public void clearCart(Long userId) {
        String key = getCartKey(userId);
        redisTemplate.delete(key);
    }
}
