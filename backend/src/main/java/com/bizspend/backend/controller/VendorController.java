package com.bizspend.backend.controller;

import com.bizspend.backend.model.User;
import com.bizspend.backend.model.Vendor;
import com.bizspend.backend.repository.UserRepository;
import com.bizspend.backend.repository.VendorRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vendors")
@CrossOrigin(origins = "*")
public class VendorController {

    private final VendorRepository repo;
    private final UserRepository userRepository;

    public VendorController(VendorRepository repo, UserRepository userRepository) {
        this.repo = repo;
        this.userRepository = userRepository;
    }

    // Helper -> Load OWNER for accountant/viewer
    private Long resolveOwnerId(User user) {
        if (user.getRole().contains("OWNER")) return user.getId();
        return 1L; // fixed owner id
    }

    // GET vendors for any role (everyone sees owner's vendors)
    @GetMapping("/{userId}")
    public List<Vendor> getVendors(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        Long ownerId = resolveOwnerId(user);
        User owner = userRepository.findById(ownerId).orElseThrow();

        return repo.findByUser(owner);
    }

    // CREATE vendor (Owner & Accountant allowed)
    @PostMapping("/{userId}")
    public Vendor createVendor(@PathVariable Long userId, @RequestBody Vendor v) {
        User user = userRepository.findById(userId).orElseThrow();
        Long ownerId = resolveOwnerId(user);
        User owner = userRepository.findById(ownerId).orElseThrow();

        v.setUser(owner);
        return repo.save(v);
    }

    // DELETE vendor (ONLY OWNER)
    @DeleteMapping("/{id}")
    public void deleteVendor(@PathVariable Long id) {
        Vendor v = repo.findById(id).orElseThrow();

        if (!v.getUser().getRole().contains("OWNER")) {
            throw new RuntimeException("Only Owner can delete vendors!");
        }

        repo.deleteById(id);
    }
}
