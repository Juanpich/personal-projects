package org.tienda.apicampo.domain.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;


import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@NoArgsConstructor
@ToString(exclude = "animales")

public class GroupObservation extends AuditableEntity{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idGroupObservation;

    private LocalDate date;

    @Column(length = 100)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String descripcion;


    @ManyToMany
    @JoinTable(
            name = "animal_group_observation",
            joinColumns = @JoinColumn(name = "id_observation"),
            inverseJoinColumns = @JoinColumn(name = "id_animal"),
            uniqueConstraints = {
                    @UniqueConstraint(columnNames = {"id_observation", "id_animal"})
            }
    )
    private List<Animal> animales = new ArrayList<>();

    public GroupObservation(String title, String  descripcion) {
        this.title = title;
        this.descripcion = descripcion;
    }
    @PrePersist
    protected void onCreate(){
        this.date = LocalDate.now();
    }
}
