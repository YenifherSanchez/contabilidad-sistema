package com.contabilidad.billing.service;

import com.contabilidad.billing.dto.CustomerResponse;
import com.contabilidad.billing.dto.ItemFacturaRequest;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class PdfGeneratorService {

    public byte[] generateInvoicePdf(List<ItemFacturaRequest> items, CustomerResponse customer,
                                     String numeroFactura, double subtotal, double igv, double total) throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document();
        PdfWriter.getInstance(document, baos);
        document.open();

        // Fuentes
        Font titleFont = new Font(Font.HELVETICA, 18, Font.BOLD);
        Font normalFont = new Font(Font.HELVETICA, 12, Font.NORMAL);
        Font smallFont = new Font(Font.HELVETICA, 10, Font.NORMAL);

        // Título
        Paragraph title = new Paragraph("FACTURA ELECTRÓNICA", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);
        document.add(Chunk.NEWLINE);

        // Datos de la empresa (pueden ser fijos)
        document.add(new Paragraph("Empresa Emisora S.A.C.", normalFont));
        document.add(new Paragraph("RUC: 20100000001", normalFont));
        document.add(Chunk.NEWLINE);

        // Datos del cliente
        document.add(new Paragraph("Cliente: " + customer.getRazonSocial(), normalFont));
        document.add(new Paragraph("RUC: " + customer.getRuc(), normalFont));
        document.add(new Paragraph("Dirección: " + (customer.getDireccionFiscal() != null ? customer.getDireccionFiscal() : customer.getDireccion() != null ? customer.getDireccion() : "No especificada"), normalFont));
        document.add(Chunk.NEWLINE);

        // Número y fecha
        document.add(new Paragraph("N° Factura: " + numeroFactura, normalFont));
        document.add(new Paragraph("Fecha: " + java.time.LocalDate.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")), normalFont));
        document.add(Chunk.NEWLINE);

        // Tabla de items
        Table table = new Table(4);
        table.setWidth(100);
        table.addCell(new Cell(new Phrase("Descripción", smallFont)));
        table.addCell(new Cell(new Phrase("Cantidad", smallFont)));
        table.addCell(new Cell(new Phrase("P. Unitario", smallFont)));
        table.addCell(new Cell(new Phrase("Subtotal", smallFont)));

        for (ItemFacturaRequest item : items) {
            table.addCell(new Cell(new Phrase(item.getDescripcion(), normalFont)));
            table.addCell(new Cell(new Phrase(String.valueOf(item.getCantidad()), normalFont)));
            table.addCell(new Cell(new Phrase(String.format("%.2f", item.getPrecioUnitario()), normalFont)));
            double itemSubtotal = item.getCantidad() * item.getPrecioUnitario();
            table.addCell(new Cell(new Phrase(String.format("%.2f", itemSubtotal), normalFont)));
        }

        document.add(table);
        document.add(Chunk.NEWLINE);

        // Totales
        document.add(new Paragraph("Subtotal: S/ " + String.format("%.2f", subtotal), normalFont));
        document.add(new Paragraph("IGV (18%): S/ " + String.format("%.2f", igv), normalFont));
        document.add(new Paragraph("TOTAL: S/ " + String.format("%.2f", total), normalFont));

        document.close();
        return baos.toByteArray();
    }
}