package com.bizspend.backend.controller;

import com.bizspend.backend.model.Client;
import com.bizspend.backend.model.User;
import com.bizspend.backend.repository.ClientRepository;
import com.bizspend.backend.repository.UserRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients")
@CrossOrigin(origins = "*")
public class ClientController {

    private final ClientRepository repo;
    private final UserRepository userRepository;

    public ClientController(ClientRepository repo, UserRepository userRepository) {
        this.repo = repo;
        this.userRepository = userRepository;
    }

    // Helper → same logic for accountant/viewer: load owner data
    private Long resolveOwnerId(User user) {
        if (user.getRole().contains("OWNER")) return user.getId();
        return 1L; // Only 1 owner in system
    }

    // GET CLIENTS for any role (all see owner's clients)
    @GetMapping("/{userId}")
    public List<Client> getClients(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        Long ownerId = resolveOwnerId(user);
        User owner = userRepository.findById(ownerId).orElseThrow();

        return repo.findByUser(owner);
    }

    // CREATE CLIENT (Owner + Accountant allowed)
    @PostMapping("/{userId}")
    public Client addClient(@PathVariable Long userId, @RequestBody Client c) {
        User user = userRepository.findById(userId).orElseThrow();
        Long ownerId = resolveOwnerId(user);
        User owner = userRepository.findById(ownerId).orElseThrow();

        c.setUser(owner);
        return repo.save(c);
    }

    // DELETE CLIENT (ONLY OWNER)
    @DeleteMapping("/{id}")
    public void deleteClient(@PathVariable Long id) {
        Client c = repo.findById(id).orElseThrow();

        if (!c.getUser().getRole().contains("OWNER")) {
            throw new RuntimeException("Only Owner can delete clients!");
        }

        repo.deleteById(id);
    }
}
