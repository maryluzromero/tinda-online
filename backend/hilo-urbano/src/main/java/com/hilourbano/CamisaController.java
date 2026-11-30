
package com.hilourbano;

import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175"
})
@RestController
@RequestMapping("/api/camisas")
public class CamisaController {

    private final CamisaRepository camisaRepository;

    public CamisaController(CamisaRepository camisaRepository) {
        this.camisaRepository = camisaRepository;
    }

    // CONSULTAR TODAS LAS CAMISAS
    @GetMapping
    public List<Camisa> listarCamisas() {
        return camisaRepository.findAll();
    }

    // CONSULTAR UNA CAMISA POR ID
    @GetMapping("/{id}")
    public ResponseEntity<Camisa> buscarCamisa(@PathVariable Integer id) {
        Optional<Camisa> camisa = camisaRepository.findById(id);

        return camisa.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // REGISTRAR UNA CAMISA
    @PostMapping
    public Camisa registrarCamisa(@RequestBody Camisa camisa) {
        return camisaRepository.save(camisa);
    }

    // ACTUALIZAR UNA CAMISA
    @PutMapping("/{id}")
    public ResponseEntity<Camisa> actualizarCamisa(
            @PathVariable Integer id,
            @RequestBody Camisa datos) {

        Optional<Camisa> resultado = camisaRepository.findById(id);

        if (resultado.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Camisa camisa = resultado.get();

        camisa.setNombre(datos.getNombre());
        camisa.setPrecio(datos.getPrecio());
        camisa.setTalla(datos.getTalla());
        camisa.setColor(datos.getColor());
        camisa.setStock(datos.getStock());
        camisa.setCategoria(datos.getCategoria());

        return ResponseEntity.ok(camisaRepository.save(camisa));
    }

    // ELIMINAR UNA CAMISA
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarCamisa(@PathVariable Integer id) {
        if (!camisaRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        camisaRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
