package org.nfupt4.diligence.repository.jpa;


import org.nfupt4.diligence.repository.entry.Location;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LocationRepository extends JpaRepository<Location, Long> {

    Optional<Location> findByLocName(String locName);
}
