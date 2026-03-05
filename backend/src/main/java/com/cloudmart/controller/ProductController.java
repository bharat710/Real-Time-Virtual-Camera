package com.cloudmart.controller;

import com.cloudmart.dto.MessageResponse;
import com.cloudmart.dto.ProductDetailResponse;
import com.cloudmart.model.Product;
import com.cloudmart.model.ProductExtended;
import com.cloudmart.model.Review;
import com.cloudmart.repository.ProductRepository;
import com.cloudmart.repository.ProductExtendedRepository;
import com.cloudmart.repository.ReviewRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductRepository productRepository;
    private final ProductExtendedRepository productExtendedRepository;
    private final ReviewRepository reviewRepository;

    public ProductController(ProductRepository productRepository,
                             ProductExtendedRepository productExtendedRepository,
                             ReviewRepository reviewRepository) {
        this.productRepository = productRepository;
        this.productExtendedRepository = productExtendedRepository;
        this.reviewRepository = reviewRepository;
    }

    private String getAuthenticatedUserEmail() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetails) {
            return ((UserDetails) principal).getUsername();
        }
        return null;
    }

    // --- Customer / Public Endpoints ---

    @GetMapping("/api/products")
    public ResponseEntity<List<Product>> getAllProducts(@RequestParam(value = "search", required = false) String search) {
        List<Product> products;
        if (search != null && !search.trim().isEmpty()) {
            products = productRepository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(search, search);
        } else {
            products = productRepository.findAll();
        }
        return ResponseEntity.ok(products);
    }

    @GetMapping("/api/products/{id}")
    public ResponseEntity<?> getProductById(@PathVariable Long id) {
        return productRepository.findById(id)
                .<ResponseEntity<?>>map(product -> {
                    // Fetch extended data from MongoDB
                    ProductExtended extended = productExtendedRepository.findById(String.valueOf(id)).orElse(null);
                    String richDesc = extended != null ? extended.getRichDescription() : "";
                    List<ProductExtended.Faq> faqs = extended != null ? extended.getFaqs() : new ArrayList<>();

                    // Fetch reviews from MongoDB
                    List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(id);

                    // Stitch responses
                    ProductDetailResponse detailResponse = new ProductDetailResponse(product, richDesc, faqs, reviews);
                    return ResponseEntity.ok(detailResponse);
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new MessageResponse("Error: Product not found with id: " + id)));
    }

    @PostMapping("/api/products/{id}/reviews")
    public ResponseEntity<?> addProductReview(@PathVariable Long id, @RequestBody Review reviewRequest) {
        String email = getAuthenticatedUserEmail();
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new MessageResponse("Error: Unauthorized access"));
        }

        return productRepository.findById(id)
                .<ResponseEntity<?>>map(product -> {
                    if (reviewRequest.getRating() == null || reviewRequest.getRating() < 1 || reviewRequest.getRating() > 5) {
                        return ResponseEntity.badRequest().body(new MessageResponse("Error: Rating must be between 1 and 5"));
                    }

                    Review review = new Review();
                    review.setProductId(id);
                    review.setUserEmail(email);
                    review.setRating(reviewRequest.getRating());
                    review.setComment(reviewRequest.getComment());

                    Review savedReview = reviewRepository.save(review);
                    return ResponseEntity.status(HttpStatus.CREATED).body(savedReview);
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new MessageResponse("Error: Product not found with id: " + id)));
    }

    // --- Admin Endpoints ---

    @PostMapping("/api/admin/products")
    public ResponseEntity<?> createProduct(@RequestBody Product product) {
        if (product.getName() == null || product.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Product name is required"));
        }
        if (product.getPrice() == null || product.getPrice() < 0) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Product price must be greater than or equal to 0"));
        }
        if (product.getStockQuantity() == null || product.getStockQuantity() < 0) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Stock quantity must be greater than or equal to 0"));
        }

        Product savedProduct = productRepository.save(product);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedProduct);
    }

    @PostMapping("/api/admin/products/{id}/extended")
    public ResponseEntity<?> updateExtendedProduct(@PathVariable Long id, @RequestBody ProductExtended extendedData) {
        return productRepository.findById(id)
                .<ResponseEntity<?>>map(product -> {
                    extendedData.setId(String.valueOf(id));
                    ProductExtended savedExtended = productExtendedRepository.save(extendedData);
                    return ResponseEntity.ok(savedExtended);
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new MessageResponse("Error: Product not found with id: " + id)));
    }

    @PutMapping("/api/admin/products/{id}")
    public ResponseEntity<?> updateProduct(@PathVariable Long id, @RequestBody Product productDetails) {
        return productRepository.findById(id)
                .<ResponseEntity<?>>map(product -> {
                    product.setName(productDetails.getName());
                    product.setDescription(productDetails.getDescription());
                    product.setPrice(productDetails.getPrice());
                    product.setStockQuantity(productDetails.getStockQuantity());
                    Product updatedProduct = productRepository.save(product);
                    return ResponseEntity.ok(updatedProduct);
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new MessageResponse("Error: Product not found with id: " + id)));
    }

    @DeleteMapping("/api/admin/products/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        return productRepository.findById(id)
                .<ResponseEntity<?>>map(product -> {
                    productRepository.delete(product);
                    // Also cleanup extended details and reviews in Mongo
                    productExtendedRepository.deleteById(String.valueOf(id));
                    List<Review> reviews = reviewRepository.findByProductIdOrderByCreatedAtDesc(id);
                    reviewRepository.deleteAll(reviews);

                    return ResponseEntity.ok(new MessageResponse("Product deleted successfully"));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new MessageResponse("Error: Product not found with id: " + id)));
    }
}

