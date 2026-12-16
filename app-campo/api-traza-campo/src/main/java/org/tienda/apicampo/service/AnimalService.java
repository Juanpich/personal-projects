package org.tienda.apicampo.service;


import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.tienda.apicampo.domain.dto.AnimalDto;
import org.tienda.apicampo.domain.entities.*;
import org.tienda.apicampo.domain.exceptions.*;
import org.tienda.apicampo.repository.AnimalRepository;
import org.tienda.apicampo.repository.CategoryRepository;
import org.tienda.apicampo.repository.LoteRepository;
import org.tienda.apicampo.repository.ObservationRepository;

import java.util.List;

@Service
public class AnimalService {
    private final AnimalRepository repository;
    private final CategoryRepository categoryRepository;
    private final ObservationRepository observationRepository;
    private final LoteRepository loteRepository;

    public  AnimalService(AnimalRepository repository, CategoryRepository catRepo,LoteRepository loteRepository,ObservationRepository observationRepository) {
	    this.repository = repository;
        this.categoryRepository = catRepo;
        this.observationRepository = observationRepository;
        this.loteRepository = loteRepository;
    }

    @Transactional(readOnly = true)
    public List<AnimalDto> getAllAnimal(String category, String lote, String state) {
        // 1. Si vienen vacíos o nulos, los transformamos en null para que la query los ignore
        String categoryParam = (category == null || category.trim().isEmpty()) ? null : category;
        String loteParam = (lote == null || lote.trim().isEmpty()) ? null : lote;

        // 2. Evaluamos el state de forma segura para evitar NullPointerException si viene null
        State stateS = null;
        if (state != null && !state.trim().isEmpty()) {
            stateS = State.valueOf(state.toUpperCase());
        }

        // 3. Llamamos directamente a la query.
        // Como tu JPQL usa "(:param IS NULL OR ...)", manejará automáticamente
        // si mandaste 1, 2, los 3 filtros o ninguno.
        return this.repository.findAllByCategoryAndLoteAndState(categoryParam, loteParam, stateS);
    }

    @Transactional
    public AnimalDto createAnimal(AnimalDto animalDto) {
        //verificar datos obligatorios
        //ver si el campo caravana existe
        if(animalDto.getCaravanNumber() == null) {
            throw new RequiredFieldException("caravanNumber");
        }
        if(this.repository.getAnimalByCaravanNumber(animalDto.getCaravanNumber()) != null){
            throw new AnimalAlreadyExistsException(animalDto.getCaravanNumber());
        }
        Animal newAnimal = new Animal();


        if (animalDto.getIdCategory() != null) {
            Category category = this.categoryRepository.findById(animalDto.getIdCategory()).orElseThrow(()-> new NonExistentCategoryException(animalDto.getIdCategory().toString()));
            newAnimal.setCategory(category);
        } else {
            newAnimal.setCategory(null); // Explicitamente null
        }
        newAnimal.setCaravanNumber(animalDto.getCaravanNumber());

        if(animalDto.getLastWeight() != null ){
            newAnimal.setLastWeight(animalDto.getLastWeight());
        }else
            newAnimal.setLastWeight(0.0);

        if(animalDto.getState() != null) {
            try {
                State newState = State.valueOf(animalDto.getState().toString().toUpperCase());
                newAnimal.setState(newState);
            } catch (IllegalArgumentException | NullPointerException e) {
                throw new RequiredFieldException(animalDto.getState().toString());
            }
        }else {
            newAnimal.setState(State.ACTIVO);
        }

        return new AnimalDto (repository.save(newAnimal));

    }

    @Transactional
    public AnimalDto updateAnimal(AnimalDto animalDto) {
        // 1. Buscamos el animal existente
        Animal animalOld = this.repository.findById(animalDto.getIdAnimal())
                .orElseThrow(() -> new NonExistentAnimalException(animalDto.getIdAnimal().toString()));

        // 2. Número de caravana (solo actualiza si cambió y no está duplicado)
        if (animalDto.getCaravanNumber() != null && !animalOld.getCaravanNumber().equals(animalDto.getCaravanNumber())) {
            if (this.repository.getAnimalByCaravanNumber(animalDto.getCaravanNumber()) != null) {
                throw new AnimalAlreadyExistsException(animalDto.getCaravanNumber());
            }
            animalOld.setCaravanNumber(animalDto.getCaravanNumber());
        }

        // 3. Peso (solo actualiza si vino en el DTO y es estrictamente mayor a 0)
        if (animalDto.getLastWeight() != null && animalDto.getLastWeight() > 0.0) {
            animalOld.setLastWeight(animalDto.getLastWeight());
        }

        // 4. Categoría (solo actualiza si la mandaron explícitamente)
        if (animalDto.getIdCategory() != null) {
            if (animalOld.getCategory() == null || !animalDto.getIdCategory().equals(animalOld.getCategory().getIdCategory())) {
                Category cat = this.categoryRepository.findById(animalDto.getIdCategory())
                        .orElseThrow(() -> new NonExistentCategoryException(animalDto.getIdCategory().toString()));
                animalOld.setCategory(cat);
            }
        }

        // 5. Estado (solo actualiza si vino en el DTO)
        if (animalDto.getState() != null) {
            try {
                State newState = State.valueOf(animalDto.getState().toString().toUpperCase());
                animalOld.setState(newState);
            } catch (IllegalArgumentException | NullPointerException e) {
                throw new RequiredFieldException(animalDto.getState().toString());
            }
        }

        Animal updatedAnimal = this.repository.save(animalOld);
        return new AnimalDto(updatedAnimal);
    }
    @Transactional(readOnly = true)
    public AnimalDto getAnimalByCaravan(Long nro) {
        Animal an = this.repository.getAnimalByCaravanNumber(nro);
        if(an == null){
            throw new NonExistentAnimalException( " caravan" + nro.toString());
        }
        return new AnimalDto(an);
    }
    @Transactional
    public void deleteAnimal(Long id) {
        if(!this.repository.existsById(id))
            throw new NonExistentAnimalException(id.toString());
        if(this.observationRepository.existsObservationByAnimal_IdAnimal(id)){
            throw new DatabaseException("The animal has associated observations");
        }
        this.repository.deleteById(id);
    }
    @Transactional
    public AnimalDto assignLote(Long idAnimal, Long idLote) {
        Animal animal = repository.findById(idAnimal)
                .orElseThrow(() -> new NonExistentAnimalException(idAnimal.toString()));
        Lote lote = (idLote == null) ? null
                : loteRepository.findById(idLote)
                .orElseThrow(() -> new NonExistentLoteException(idLote.toString()));
        animal.setLote(lote);
        return new AnimalDto(animal);
    }
}
