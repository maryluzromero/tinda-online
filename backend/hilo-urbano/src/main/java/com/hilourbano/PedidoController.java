
package com.hilourbano;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175"
})
@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoRepository pedidoRepository;
    private final DetallePedidoRepository detallePedidoRepository;
    private final UsuarioRepository usuarioRepository;
    private final CamisaRepository camisaRepository;

    public PedidoController(
            PedidoRepository pedidoRepository,
            DetallePedidoRepository detallePedidoRepository,
            UsuarioRepository usuarioRepository,
            CamisaRepository camisaRepository) {

        this.pedidoRepository = pedidoRepository;
        this.detallePedidoRepository = detallePedidoRepository;
        this.usuarioRepository = usuarioRepository;
        this.camisaRepository = camisaRepository;
    }

    @GetMapping
    public List<Map<String, Object>> listarPedidos() {
        return pedidoRepository.findAll()
            .stream()
            .map(pedido -> Map.<String, Object>of(
                "idPedido", pedido.getIdPedido(),
                "fecha", pedido.getFecha(),
                "total", pedido.getTotal(),
                "usuario", Map.of(
                    "idUsuario", pedido.getUsuario().getIdUsuario(),
                    "nombre", pedido.getUsuario().getNombre(),
                    "correo", pedido.getUsuario().getCorreo()
                )
            ))
            .collect(Collectors.toList());
    }

    @PostMapping
    @Transactional
    public ResponseEntity<Map<String, Object>> registrarPedido(
            @RequestBody PedidoRequest solicitud) {

        if (solicitud == null ||
                solicitud.idUsuario() == null ||
                solicitud.items() == null ||
                solicitud.items().isEmpty()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "El pedido debe incluir un usuario y productos."
            );
        }

        Usuario usuario = usuarioRepository.findById(
            solicitud.idUsuario()
        ).orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "El usuario no existe."
        ));

        Pedido pedido = new Pedido();
        pedido.setFecha(LocalDateTime.now());
        pedido.setUsuario(usuario);
        pedido.setTotal(BigDecimal.ZERO);

        pedido = pedidoRepository.save(pedido);

        BigDecimal total = BigDecimal.ZERO;

        for (PedidoRequest.Item item : solicitud.items()) {

            if (item.idCamisa() == null ||
                    item.cantidad() == null ||
                    item.cantidad() <= 0) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La camisa y la cantidad deben ser vÃ¡lidas."
                );
            }

            Camisa camisa = camisaRepository.findById(
                item.idCamisa()
            ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Una de las camisas no existe."
            ));

            if (camisa.getStock() < item.cantidad()) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No hay existencias suficientes de: "
                        + camisa.getNombre()
                );
            }

            DetallePedido detalle = new DetallePedido();
            detalle.setPedido(pedido);
            detalle.setCamisa(camisa);
            detalle.setCantidad(item.cantidad());
            detalle.setPrecioUnitario(camisa.getPrecio());

            detallePedidoRepository.save(detalle);

            BigDecimal subtotal = camisa.getPrecio().multiply(
                BigDecimal.valueOf(item.cantidad())
            );

            total = total.add(subtotal);

            camisa.setStock(camisa.getStock() - item.cantidad());
            camisaRepository.save(camisa);
        }

        pedido.setTotal(total);
        pedidoRepository.save(pedido);

        return ResponseEntity.ok(Map.of(
            "mensaje", "Compra registrada correctamente.",
            "idPedido", pedido.getIdPedido(),
            "fecha", pedido.getFecha(),
            "total", pedido.getTotal(),
            "idUsuario", usuario.getIdUsuario()
        ));
    }
}

