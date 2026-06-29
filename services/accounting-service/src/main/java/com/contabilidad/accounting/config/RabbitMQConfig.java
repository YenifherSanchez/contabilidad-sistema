package com.contabilidad.accounting.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String INVOICE_QUEUE = "invoice.created.queue";
    public static final String INVOICE_EXCHANGE = "accounting.exchange";

    @Bean
    public Jackson2JsonMessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory,
                                         Jackson2JsonMessageConverter converter) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(converter);
        return template;
    }

    @Bean
    public Queue invoiceCreatedQueue() {
        return new Queue(INVOICE_QUEUE, true);
    }

    @Bean
    public DirectExchange accountingExchange() {
        return new DirectExchange(INVOICE_EXCHANGE);
    }

    @Bean
    public Binding bindingInvoiceCreated() {
        return BindingBuilder.bind(invoiceCreatedQueue())
                .to(accountingExchange())
                .with("invoice.created");
    }
}