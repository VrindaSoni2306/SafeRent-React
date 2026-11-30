
package com.saferent.repository;

import com.saferent.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long> {

    List<Property> findByOwnerId(Long ownerId);

    // Fetch only active properties
    List<Property> findByStatus(Property.PropertyStatus status);
}
