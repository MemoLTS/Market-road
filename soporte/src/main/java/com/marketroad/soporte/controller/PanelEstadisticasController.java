package com.marketroad.soporte.controller;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.marketroad.soporte.dto.EstadisticasDTO;
import com.marketroad.soporte.security.IdentidadPersonal;
import com.marketroad.soporte.service.EstadisticasService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/v1/soporte/panel/estadisticas")
@SecurityRequirement(name = "tokenPersonal")
@Tag(name = "Panel: estadísticas")
public class PanelEstadisticasController {
    @Autowired
    private EstadisticasService service;

    @GetMapping
    public ResponseEntity<EstadisticasDTO> obtener(HttpServletRequest request) {
        return ResponseEntity.ok(service.obtener(IdentidadPersonal.de(request)));
    }
}
