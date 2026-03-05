package com.cloudmart.repository;

import com.cloudmart.model.ProductExtended;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductExtendedRepository extends MongoRepository<ProductExtended, String> {
}
