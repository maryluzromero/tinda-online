package com.hilourbano;

import java.util.List;

public record PedidoRequest(
    Integer idUsuario,
    List<Item> items
) {
    public record Item(
        Integer idCamisa,
        Integer cantidad
    ) {
    }
}