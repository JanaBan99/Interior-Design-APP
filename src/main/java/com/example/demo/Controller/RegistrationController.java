package com.example.demo.Controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Model.MyAppUser;
import com.example.demo.Model.MyAppUserRepository;
// email verification removed; no longer required

@RestController
public class RegistrationController {
    
    @Autowired
    private MyAppUserRepository myAppUserRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    // Accept JSON or form-encoded submissions
    @PostMapping(value = "/req/signup")
    public ResponseEntity<String> createUser(@RequestBody(required = false) MyAppUser user, MyAppUser formUser){
        // Spring will bind form fields to 'formUser' when content type is application/x-www-form-urlencoded
        if(user == null) user = formUser;
        // only username, password and role are required
        if(user.getUsername() == null || user.getPassword() == null){
            return new ResponseEntity<>("username and password required", HttpStatus.BAD_REQUEST);
        }

        if(myAppUserRepository.findByUsername(user.getUsername()).isPresent()){
            return new ResponseEntity<>("Username already exists", HttpStatus.CONFLICT);
        }

        MyAppUser newUser = new MyAppUser();
        newUser.setUsername(user.getUsername());
        newUser.setPassword(passwordEncoder.encode(user.getPassword()));
        if(user.getRole() != null) newUser.setRole(user.getRole());
        // populate email to satisfy existing DB schema constraints
        if(user.getEmail() == null || user.getEmail().isEmpty()){
            newUser.setEmail(user.getUsername() + "@example.local");
        } else {
            newUser.setEmail(user.getEmail());
        }

        myAppUserRepository.save(newUser);

        return new ResponseEntity<>("Registration successful", HttpStatus.CREATED);
    }
    
}
