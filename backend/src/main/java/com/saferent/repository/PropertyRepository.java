package com.saferent.repository;

import com.saferent.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long> {

    List<Property> findByOwnerId(Long ownerId);

    List<Property> findByStatus(Property.PropertyStatus status);

    List<Property> findByStatusIn(List<Property.PropertyStatus> statuses);

    Optional<Property> findByIdAndOwnerId(Long id, Long ownerId);

    long countByStatus(Property.PropertyStatus status);
}
