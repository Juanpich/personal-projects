package org.tienda.apicampo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class ApiCampoApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiCampoApplication.class, args);
    }

}
