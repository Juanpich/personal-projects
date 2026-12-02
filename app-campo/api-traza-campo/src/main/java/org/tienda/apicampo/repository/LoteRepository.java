package org.tienda.apicampo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.tienda.apicampo.domain.dto.LoteDto;
import org.tienda.apicampo.domain.entities.Lote;

import java.util.List;

@Repository
public interface LoteRepository extends JpaRepository<Lote, Long> {
}
