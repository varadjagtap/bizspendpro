package com.bizspend.backend.controller;

import com.bizspend.backend.model.Company;
import com.bizspend.backend.model.User;
import com.bizspend.backend.repository.CompanyRepository;
import com.bizspend.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/company")
@CrossOrigin(origins = "*")
public class CompanyController {

    private final CompanyRepository companyRepo;
    private final UserRepository userRepo;

    public CompanyController(CompanyRepository companyRepo, UserRepository userRepo) {
        this.companyRepo = companyRepo;
        this.userRepo = userRepo;
    }

    /** Helper: resolve OWNER user for given userId (Owner / Accountant / Viewer) */
    private User resolveOwnerUser(Long userId) {
        User requester = userRepo.findById(userId).orElseThrow();

        // If requester *is* OWNER, use them as owner
        if (requester.getRole() != null && requester.getRole().contains("OWNER")) {
            return requester;
        }

        // Otherwise: for now, assume single-owner system → find first OWNER
        return userRepo.findAll().stream()
                .filter(u -> u.getRole() != null && u.getRole().contains("OWNER"))
                .findFirst()
                .orElse(requester);
    }

    /** GET company profile for the “owner” of this account group */
    @GetMapping("/{userId}")
    public Company getCompany(@PathVariable Long userId) {
        User owner = resolveOwnerUser(userId);

        return companyRepo.findByOwner(owner)
                .orElseGet(() -> {
                    // Auto-create a minimal placeholder company if none exists yet
                    Company c = new Company();
                    c.setOwner(owner);
                    c.setBusinessName(owner.getName() + " Company");
                    c.setGstNumber(null);
                    c.setAddress(null);
                    c.setPhone(null);
                    c.setLogoUrl(null);
                    return companyRepo.save(c);
                });
    }

    /** UPDATE company profile – only OWNER is allowed */
    @PutMapping("/{userId}")
    public Company updateCompany(@PathVariable Long userId, @RequestBody Company payload) {
        User requester = userRepo.findById(userId).orElseThrow();

        if (requester.getRole() == null || !requester.getRole().contains("OWNER")) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only Owner can update company profile");
        }

        // Owner = requester in this case
        User owner = requester;

        Company existing = companyRepo.findByOwner(owner)
                .orElseGet(() -> {
                    Company c = new Company();
                    c.setOwner(owner);
                    return c;
                });

        existing.setBusinessName(payload.getBusinessName());
        existing.setGstNumber(payload.getGstNumber());
        existing.setAddress(payload.getAddress());
        existing.setPhone(payload.getPhone());
        existing.setLogoUrl(payload.getLogoUrl());

        return companyRepo.save(existing);
    }
}
