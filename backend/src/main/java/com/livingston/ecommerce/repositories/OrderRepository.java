package com.livingston.ecommerce.repositories;

import com.livingston.ecommerce.entities.Order;
import com.livingston.ecommerce.entities.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserOrderByCreatedAtDesc(User user);
    Page<Order> findByUser(User user, Pageable pageable);
    List<Order> findByUserId(Long userId);
    Page<Order> findAll(Pageable pageable);
}