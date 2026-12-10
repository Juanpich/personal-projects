package org.tienda.apicampo.domain.dto;

import jakarta.persistence.Column;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.tienda.apicampo.domain.entities.Animal;
import org.tienda.apicampo.domain.entities.GroupObservation;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GroupObservationDto {
    private Long idGroupObservation;
    private LocalDate date;
    private String title;
    private String descripcion;
    private List<AnimalDto> animales = new ArrayList<>();
    private String createdBy;
    private String lastModifiedBy;
    private LocalDateTime lastModifiedAt;
    public GroupObservationDto(Long idGroupObservation, LocalDate date, String title, String descripcion) {
        this.idGroupObservation = idGroupObservation;
        this.date = date;
        this.title = title;
        this.descripcion = descripcion;
    }
    public GroupObservationDto(GroupObservation groupObservation) {
        this.idGroupObservation = groupObservation.getIdGroupObservation();
        this.date = groupObservation.getDate();
        this.title = groupObservation.getTitle();
        this.descripcion = groupObservation.getDescripcion();
        this.animales = groupObservation.getAnimales() != null
                ? groupObservation.getAnimales().stream().map(AnimalDto::new).toList()
                : List.of();
        this.createdBy = groupObservation.getCreatedBy();
        this.lastModifiedBy = groupObservation.getLastModifiedBy();
        this.lastModifiedAt = groupObservation.getLastModifiedAt();
    }

}
