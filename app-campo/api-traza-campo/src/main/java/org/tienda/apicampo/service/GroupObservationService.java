package org.tienda.apicampo.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.tienda.apicampo.domain.dto.AnimalDto;
import org.tienda.apicampo.domain.dto.GroupObservationDto;
import org.tienda.apicampo.domain.dto.ObservationDto;
import org.tienda.apicampo.domain.entities.Animal;
import org.tienda.apicampo.domain.entities.GroupObservation;
import org.tienda.apicampo.domain.exceptions.*;
import org.tienda.apicampo.repository.AnimalRepository;
import org.tienda.apicampo.repository.GroupObservationRepository;

import java.util.List;

@Service
public class GroupObservationService {
    private final GroupObservationRepository repository;
    private final AnimalRepository animalRepository;
    public GroupObservationService(GroupObservationRepository repository, AnimalRepository animalRepository) {
        this.repository = repository;
        this.animalRepository = animalRepository;
    }

    @Transactional(readOnly = true)
    public List<GroupObservationDto> getAllGroupObservation() {
        List<GroupObservation> observations = this.repository.findAllWithAnimals();

        return observations.stream()
                .map(GroupObservationDto::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public GroupObservationDto getGroupObservationById(Long id) {
        GroupObservation observations = this.repository.findById(id).orElseThrow(() -> new NonExistentGroupObservationException(id));
        return new GroupObservationDto(observations);
    }

    @Transactional(readOnly = true)
    public List<GroupObservationDto> getGroupObservationByAnimalCaravanNumber(Long caravanNumber) {
        List<GroupObservation> observations = this.repository.findAllWithByCaravanNumberAnimal(caravanNumber);
        return observations.stream()
                .map(GroupObservationDto::new)
                .toList();
    }

    public GroupObservationDto createGroupObservation(GroupObservationDto groupDto) {
        GroupObservation observation = new GroupObservation();
        if(groupDto.getTitle().trim().isEmpty()) {
            throw new RequiredFieldException("Title");
        }
        observation.setTitle(groupDto.getTitle());
        observation.setDescripcion(groupDto.getDescripcion());
        return new GroupObservationDto(this.repository.save(observation));
    }

    public GroupObservationDto updateGroupObservation(GroupObservationDto groupDto) {
        GroupObservation observation = this.repository.findById(groupDto.getIdGroupObservation()).orElseThrow(()-> new NonExistentGroupObservationException(groupDto.getIdGroupObservation()));
        if(groupDto.getTitle() != null && !groupDto.getTitle().trim().isEmpty()) {
            observation.setTitle(groupDto.getTitle());
        }
        if(groupDto.getDescripcion() != null && !groupDto.getDescripcion().trim().isEmpty()) {
            observation.setDescripcion(groupDto.getDescripcion());
        }


        return new GroupObservationDto(this.repository.save(observation));
    }

    public void deleteGroupObservation(Long id) {
        GroupObservation observation = this.repository.findById(id).orElseThrow(()-> new NonExistentGroupObservationException(id));
        if(observation.getAnimales().isEmpty())
            this.repository.delete(observation);
        else
            throw new DatabaseException("Animals associated with group observation");
    }
    public void associateAnimalObservation(Long id, Long caravanNumber){
        GroupObservation group = this.repository.findById(id).orElseThrow(()-> new NonExistentGroupObservationException(id));
        Animal animal = this.animalRepository.getAnimalByCaravanNumber(caravanNumber);
        if(animal == null)
            throw new NonExistentAnimalException("Caravan Number:" + caravanNumber);
        if(group.getAnimales().contains(animal))
            throw new AnimalAlreadyExistsException(caravanNumber);
        group.getAnimales().add(animal);
        this.repository.save(group);
    }
    public void disassociateAnimalObservation(Long id, Long caravanNumber){
        GroupObservation group = this.repository.findById(id).orElseThrow(()-> new NonExistentGroupObservationException(id));
        Animal animal = this.animalRepository.getAnimalByCaravanNumber(caravanNumber);
        if(animal == null)
            throw new NonExistentAnimalException("Caravan Number:" + caravanNumber);
        if(!group.getAnimales().contains(animal))
            throw new NonExistentAnimalException(caravanNumber.toString());
        group.getAnimales().remove(animal);
        this.repository.save(group);
    }

}
