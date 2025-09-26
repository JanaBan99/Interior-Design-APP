package com.example.demo.Controller;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Model.MyAppUserRepository;

@RestController
public class DebugController {

    @Autowired
    private MyAppUserRepository repo;

    @GetMapping("/debug/users")
    public List<Map<String,Object>> listUsers(){
        return repo.findAll().stream().map(u -> {
            java.util.Map<String,Object> m = new java.util.HashMap<>();
            m.put("id", u.getId());
            m.put("username", u.getUsername());
            m.put("role", u.getRole());
            return m;
        }).collect(Collectors.toList());
    }
}
