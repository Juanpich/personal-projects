package org.tienda.apicampo.domain.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;


@NoArgsConstructor
@Getter
@Setter
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString(exclude = "animal")
@Entity
public class Observation extends AuditableEntity{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long idObervation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(nullable = false)
    private Animal animal;
    @Column(nullable = true)
    private Double weight;
    @Column(nullable = true)
    private String description;
    private LocalDateTime dataTime;

    public Observation(Animal animal, Double weight, String description) {
        this.animal = animal;
        this.weight = weight;
        this.description = description;
    }

    @PrePersist
    private void onCreate() {
        this.dataTime = LocalDateTime.now();
    }

}
