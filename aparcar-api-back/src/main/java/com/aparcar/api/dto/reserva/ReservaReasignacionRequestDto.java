package com.aparcar.api.dto.reserva;

import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record ReservaReasignacionRequestDto(
        @NotNull(message = "La cochera destino es obligatoria")
        UUID cocheraId
) {
}
