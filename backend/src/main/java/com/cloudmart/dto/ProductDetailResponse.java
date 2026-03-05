package com.cloudmart.dto;

import com.cloudmart.model.Product;
import com.cloudmart.model.ProductExtended.Faq;
import com.cloudmart.model.Review;

import java.util.ArrayList;
import java.util.List;

public class ProductDetailResponse {
    private Long id;
    private String name;
    private String description;
    private Double price;
    private Integer stockQuantity;
    private String richDescription;
    private List<Faq> faqs = new ArrayList<>();
    private List<Review> reviews = new ArrayList<>();

    public ProductDetailResponse() {}

    public ProductDetailResponse(Product product, String richDescription, List<Faq> faqs, List<Review> reviews) {
        this.id = product.getId();
        this.name = product.getName();
        this.description = product.getDescription();
        this.price = product.getPrice();
        this.stockQuantity = product.getStockQuantity();
        this.richDescription = richDescription;
        this.faqs = faqs != null ? faqs : new ArrayList<>();
        this.reviews = reviews != null ? reviews : new ArrayList<>();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public Integer getStockQuantity() {
        return stockQuantity;
    }

    public void setStockQuantity(Integer stockQuantity) {
        this.stockQuantity = stockQuantity;
    }

    public String getRichDescription() {
        return richDescription;
    }

    public void setRichDescription(String richDescription) {
        this.richDescription = richDescription;
    }

    public List<Faq> getFaqs() {
        return faqs;
    }

    public void setFaqs(List<Faq> faqs) {
        this.faqs = faqs;
    }

    public List<Review> getReviews() {
        return reviews;
    }

    public void setReviews(List<Review> reviews) {
        this.reviews = reviews;
    }
}
