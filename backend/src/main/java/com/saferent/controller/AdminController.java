package com.saferent.controller;

import com.saferent.dto.response.AdminDashboardResponse;
import com.saferent.dto.response.PropertyResponseDTO;
import com.saferent.entity.Property;
import com.saferent.entity.User;
import com.saferent.repository.PropertyRepository;
import com.saferent.repository.UserRepository;
import com.saferent.service.PropertyService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final PropertyService propertyService;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    public AdminController(
            PropertyService propertyService,
            PropertyRepository propertyRepository,
            UserRepository userRepository) {
        this.propertyService = propertyService;
        this.propertyRepository = propertyRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        return ResponseEntity.ok(new AdminDashboardResponse(
                userRepository.countByRole(User.Role.USER),
                userRepository.countByRole(User.Role.OWNER),
                propertyRepository.count(),
                propertyService.getPendingPropertyCount()
        ));
    }

    @GetMapping("/properties")
    public ResponseEntity<List<PropertyResponseDTO>> getProperties() {
        return ResponseEntity.ok(propertyService.getAllProperties());
    }

    @PutMapping("/properties/{id}/approve")
    public ResponseEntity<PropertyResponseDTO> approveProperty(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.updateAdminPropertyStatus(
                id, Property.PropertyStatus.APPROVED));
    }

    @PutMapping("/properties/{id}/reject")
    public ResponseEntity<PropertyResponseDTO> rejectProperty(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.updateAdminPropertyStatus(
                id, Property.PropertyStatus.REJECTED));
    }
}
