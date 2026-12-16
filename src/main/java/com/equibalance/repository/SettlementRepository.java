package com.equibalance.repository;

import com.equibalance.model.entity.Settlement;
import com.equibalance.model.enums.SettlementStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SettlementRepository extends JpaRepository<Settlement, Long> {
    List<Settlement> findBySpaceIdOrderByCreatedAtDesc(Long spaceId);
    List<Settlement> findBySpaceIdAndStatus(Long spaceId, SettlementStatus status);
}
