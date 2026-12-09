package org.tienda.apicampo.domain.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString(exclude = {"category", "lote", "groupObservation"})
@NoArgsConstructor
public class Animal extends AuditableEntity{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long idAnimal;
    @Column(nullable = false)
    private Long caravanNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(nullable = true)
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(nullable = true)
    private Lote lote;

    private LocalDate creationDate;


    @ManyToMany(mappedBy = "animales")
    private List<GroupObservation> groupObservation = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    private State state;

    private Double lastWeight;

    public Animal(Long idAnimal, Long caravan_number, LocalDate creation_date, Double last_weight, Category idCategory, Lote lote, State state) {
        this.idAnimal = idAnimal;
        this.caravanNumber = caravan_number;
        this.creationDate = creation_date;
        this.lastWeight = last_weight;
        this.category =  idCategory;
        this.lote = lote;
        this.state = state;
    }

    @PrePersist
    protected void onCreate(){
        this.creationDate = LocalDate.now();
    }

}
