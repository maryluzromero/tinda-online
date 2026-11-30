
import { useState, useEffect } from "react";

function FormularioCamisa({ onGuardar, camisaEditar, onActualizar, onCancelarEdicion }) {
  const [nombre, setNombre] = useState("");
  const [talla, setTalla] = useState("");
  const [color, setColor] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [categoria, setCategoria] = useState("1");

  useEffect(() => {
    if (camisaEditar) {
      setNombre(camisaEditar.nombre);
      setTalla(camisaEditar.talla);
      setColor(camisaEditar.color);
      setPrecio(camisaEditar.precio);
      setStock(camisaEditar.stock);
      setCategoria(String(camisaEditar.categoria?.idCategoria || 1));
    } else {
      limpiarFormulario();
    }
  }, [camisaEditar]);

  const limpiarFormulario = () => {
    setNombre("");
    setTalla("");
    setColor("");
    setPrecio("");
    setStock("");
    setCategoria("1");
  };

  const manejarEnvio = (e) => {
    e.preventDefault();

    const datosCamisa = {
      nombre,
      talla,
      color,
      precio: Number(precio),
      stock: Number(stock),
      categoria: {
        idCategoria: Number(categoria)
      }
    };

    if (camisaEditar) {
      onActualizar(camisaEditar.idCamisa, datosCamisa);
    } else {
      onGuardar(datosCamisa);
    }

    limpiarFormulario();
  };

  return (
    <section>
      <h2>
        {camisaEditar ? "Editar camisa" : "Registrar nueva camisa"}
      </h2>

      <form onSubmit={manejarEnvio}>
        <input
          type="text"
          placeholder="Nombre de la camisa"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Talla"
          value={talla}
          onChange={(e) => setTalla(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Precio"
          min="1"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Stock disponible"
          min="0"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          required
        />

        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          <option value="1">Casual</option>
          <option value="2">Formal</option>
          <option value="3">Deportiva</option>
        </select>

        <button type="submit">
  {camisaEditar ? "Actualizar camisa" : "Guardar camisa"}
</button>

{camisaEditar && (
  <button type="button" onClick={() => {
    limpiarFormulario();
    onCancelarEdicion();
  }}>
    Cancelar edición
  </button>
)}
      </form>
    </section>
  );
}

export default FormularioCamisa;
