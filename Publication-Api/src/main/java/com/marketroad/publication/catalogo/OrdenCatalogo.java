package com.marketroad.publication.catalogo;

import java.util.Locale;

public enum OrdenCatalogo {
    RELEVANCIA,
    PRECIO_ASC,
    PRECIO_DESC,
    DISTANCIA,
    RECIENTES,
    /** Alfabético por título, de la A a la Z (sin distinguir mayúsculas ni tildes). */
    NOMBRE_ASC,
    /** Alfabético por título, de la Z a la A. */
    NOMBRE_DESC;

    public static OrdenCatalogo desdeTexto(String texto) {
        if (texto == null || texto.isBlank()) {
            return RELEVANCIA;
        }
        String limpio = texto.trim().toUpperCase(Locale.ROOT).replace('-', '_');
        if (limpio.equals("PRECIO")) {
            return PRECIO_ASC;
        }
        if (limpio.equals("NOMBRE") || limpio.equals("ALFABETICO")) {
            return NOMBRE_ASC;
        }
        for (OrdenCatalogo o : values()) {
            if (o.name().equals(limpio)) {
                return o;
            }
        }
        throw new IllegalArgumentException("Orden inválido: " + texto.trim());
    }
}
