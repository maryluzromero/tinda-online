import { useState, useEffect } from "react";
import Camisa from "./Camisa";
import Carrito from "./Carrito";
import FormularioCamisa from "./FormularioCamisa";

import camisa1 from "../assets/img/camisa1.jpg";
import camisa2 from "../assets/img/camisa2.jpg";
import camisa3 from "../assets/img/camisa3.jpg";
// ID temporal del usuario de prueba registrado en la base de datos.
// Se reemplazará cuando se implemente el inicio de sesión.
const ID_USUARIO_PRUEBA = 1;
function Catalogo() {
  const [camisas, setCamisas] = useState([]);
  const [camisaEditar, setCamisaEditar] = useState(null);
  const [carrito, setCarrito] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [finalizando, setFinalizando] = useState(false);

  useEffect(() => {
    fetch("http://localhost:8080/api/camisas")
      .then((respuesta) => {
        if (!respuesta.ok) {
          throw new Error("No se pudieron consultar las camisas");
        }
        return respuesta.json();
      })
      .then((datos) => setCamisas(datos))
      .catch((error) => setError(error.message))
      .finally(() => setCargando(false));
  }, []);

  const imagenes = {
  1: camisa1,
  2: camisa2,
  3: camisa3
};

  const agregarAlCarrito = (producto) => {
    setCarrito((actual) => [...actual, producto]);
  };

  const guardarCamisa = (nuevaCamisa) => {
    fetch("http://localhost:8080/api/camisas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevaCamisa)
    })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error("No se pudo guardar la camisa");
        return respuesta.json();
      })
      .then(() => {
        alert("Camisa registrada exitosamente");
        return fetch("http://localhost:8080/api/camisas");
      })
      .then((respuesta) => respuesta.json())
      .then((datos) => setCamisas(datos))
      .catch((error) => alert(error.message));
  };

  const actualizarCamisa = (id, datosCamisa) => {
    fetch(`http://localhost:8080/api/camisas/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datosCamisa)
    })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error("No se pudo actualizar la camisa");
        alert("Camisa actualizada exitosamente");
        setCamisaEditar(null);
        return fetch("http://localhost:8080/api/camisas");
      })
      .then((respuesta) => respuesta.json())
      .then((datos) => setCamisas(datos))
      .catch((error) => alert(error.message));
  };

  const eliminarCamisa = (id) => {
    const confirmar = window.confirm(
      "Â¿EstÃ¡s seguro de que deseas eliminar esta camisa?"
    );

    if (!confirmar) return;

    fetch(`http://localhost:8080/api/camisas/${id}`, {
      method: "DELETE"
    })
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error("No se pudo eliminar la camisa");
        alert("Camisa eliminada exitosamente");
        return fetch("http://localhost:8080/api/camisas");
      })
      .then((respuesta) => respuesta.json())
      .then((datos) => setCamisas(datos))
      .catch((error) => alert(error.message));
  };

  const eliminarDelCarrito = (indice) => {
    setCarrito((actual) =>
      actual.filter((producto, index) => index !== indice)
    );
  };

  const vaciarCarrito = () => {
    setCarrito([]);
  };

  const finalizarCompra = async () => {
    if (carrito.length === 0) {
      alert("El carrito estÃ¡ vacÃ­o.");
      return;
    }

    setFinalizando(true);

    try {
      const respuesta = await fetch("http://localhost:8080/api/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idUsuario: ID_USUARIO_PRUEBA,
          items: carrito.map((producto) => ({
            idCamisa: producto.idCamisa,
            cantidad: 1
          }))
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.detail || datos.message || "No se pudo registrar la compra."
        );
      }

      alert(
        `Â¡Compra registrada correctamente!\nPedido: ${datos.idPedido}\nTotal: $${Number(datos.total).toLocaleString("es-CO")}`
      );

      setCarrito([]);

      const actualizacion = await fetch("http://localhost:8080/api/camisas");

      if (actualizacion.ok) {
        const nuevasCamisas = await actualizacion.json();
        setCamisas(nuevasCamisas);
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setFinalizando(false);
    }
  };

  if (cargando) return <p>Cargando catÃ¡logo...</p>;
  if (error) return <p>Error al cargar: {error}</p>;

  return (
    <section id="catalogo">
      <h2>Nuestro catÃ¡logo</h2>

      <FormularioCamisa
  key={camisaEditar?.idCamisa || "nuevo"}
  onGuardar={guardarCamisa}
  camisaEditar={camisaEditar}
  onActualizar={actualizarCamisa}
  onCancelarEdicion={() => setCamisaEditar(null)}
/>

      <Carrito
        productos={carrito}
        onEliminar={eliminarDelCarrito}
        onVaciar={vaciarCarrito}
        onFinalizarCompra={finalizarCompra}
        finalizando={finalizando}
      />

      <div className="lista-camisas">
        {camisas.map((camisa) => (
          <Camisa
            key={camisa.idCamisa}
            camisa={camisa}
            nombre={camisa.nombre}
            precio={Number(camisa.precio)}
            imagen={imagenes[camisa.idCamisa] || camisa1}
            descripcion={`Talla: ${camisa.talla} | Color: ${camisa.color} | Stock: ${camisa.stock}`}
            onAgregar={agregarAlCarrito}
            onEditar={setCamisaEditar}
            onEliminar={eliminarCamisa}
          />
        ))}
      </div>
    </section>
  );
}

export default Catalogo;
