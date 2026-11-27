package com.aparcar.api.controller;

import com.aparcar.api.dto.reserva.CocheraResponseDto;
import com.aparcar.api.dto.reserva.ReservaReasignacionRequestDto;
import com.aparcar.api.dto.reserva.ReservaRequestDto;
import com.aparcar.api.dto.reserva.ReservaRecurrenteRequestDto;
import com.aparcar.api.dto.reserva.ReservaResponseDto;
import com.aparcar.api.service.IReservaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.aparcar.api.security.Roles;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reservas")
@RequiredArgsConstructor
public class ReservaController {
    private final IReservaService reservaService;

    @GetMapping("/recurrentes")
    public ResponseEntity<List<ReservaResponseDto>> listarRecurrentes(Authentication authentication) {
        return ResponseEntity.ok(reservaService.listarRecurrentes(
                authentication.getName(), Roles.esPersonal(authentication)));
    }

    @PostMapping("/recurrentes")
    public ResponseEntity<List<ReservaResponseDto>> crearRecurrentes(
            @Valid @RequestBody ReservaRecurrenteRequestDto dto, Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED).body(reservaService.crearRecurrentes(
                dto, authentication.getName(), Roles.esPersonal(authentication)));
    }

    @GetMapping("/notificaciones")
    public ResponseEntity<List<ReservaResponseDto>> notificaciones(Authentication authentication) {
        return ResponseEntity.ok(reservaService.notificaciones(authentication.getName()));
    }

    
    @GetMapping("/{id}/reasignacion")
    public ResponseEntity<List<CocheraResponseDto>> cocherasParaReasignar(
            @PathVariable UUID id, Authentication authentication) {
        return ResponseEntity.ok(reservaService.cocherasParaReasignar(id, Roles.esPersonal(authentication)));
    }

    @PostMapping("/{id}/reasignar")
    public ResponseEntity<ReservaResponseDto> reasignar(
            @PathVariable UUID id, @Valid @RequestBody ReservaReasignacionRequestDto dto,
            Authentication authentication) {
        return ResponseEntity.ok(reservaService.reasignar(
                id, dto.cocheraId(), authentication.getName(), Roles.esPersonal(authentication)));
    }

    @PostMapping("/{id}/notificacion/leida")
    public ResponseEntity<ReservaResponseDto> leerNotificacion(@PathVariable UUID id, Authentication authentication) {
        return ResponseEntity.ok(reservaService.leerNotificacion(id, authentication.getName()));
    }



    @PostMapping
    public ResponseEntity<ReservaResponseDto> crear(
            @Valid @RequestBody ReservaRequestDto dto, Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reservaService.crear(dto, authentication.getName(), Roles.esPersonal(authentication)));
    }

    /**
     * El ADMIN recibe todas las reservas del sistema; un visitante, solo las
     * suyas. El filtro lo hace el backend para que no dependa de que el
     * frontend se acuerde de filtrar.
     */
    @GetMapping
    public ResponseEntity<List<ReservaResponseDto>> listar(Authentication authentication) {
        return ResponseEntity.ok(
                reservaService.listar(authentication.getName(), Roles.esPersonal(authentication)));
    }

    /**
     * Da de baja la reserva. Es POST y no DELETE porque no borra nada: la pasa
     * a CANCELADA y libera la cochera, dejando el registro para el historial.
     */
    @PostMapping("/{id}/cancelar")
    public ResponseEntity<ReservaResponseDto> cancelar(
            @PathVariable UUID id, Authentication authentication) {
        return ResponseEntity.ok(
                reservaService.cancelar(id, authentication.getName(), Roles.esPersonal(authentication)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReservaResponseDto> obtenerPorId(
            @PathVariable UUID id, Authentication authentication) {
        return ResponseEntity.ok(
                reservaService.obtenerPorId(id, authentication.getName(), Roles.esPersonal(authentication)));
    }
}
