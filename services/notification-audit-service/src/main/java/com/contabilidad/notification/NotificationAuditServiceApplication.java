package com.contabilidad.notification;

import org.springframework.amqp.rabbit.annotation.EnableRabbit;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableDiscoveryClient
@EnableFeignClients
@EnableRabbit   // Habilita los listeners de RabbitMQ
@EnableAsync
public class NotificationAuditServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(NotificationAuditServiceApplication.class, args);
	}

}
