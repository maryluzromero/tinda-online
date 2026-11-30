
function Camisa({ camisa, nombre, precio, imagen, descripcion, onAgregar, onEditar, onEliminar }) {
  return (
    <article className="camisa">
      <img src={imagen} alt={nombre} />
      <h3>{nombre}</h3>
      <p>{descripcion}</p>
      <strong>${precio.toLocaleString("es-CO")}</strong>

      <button onClick={() => onAgregar({ nombre, precio })}>
        Agregar al carrito
      </button>

      <button onClick={() => onEditar(camisa)}>
        Editar
      </button>

      <button onClick={() => onEliminar(camisa.idCamisa)}>
        Eliminar
      </button>
    </article>
  );
}

export default Camisa;
