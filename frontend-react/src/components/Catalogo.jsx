
import { useState, useEffect } from "react";
import Camisa from "./Camisa";
import Carrito from "./Carrito";
import FormularioCamisa from "./FormularioCamisa";

import camisa1 from "../assets/img/camisa1.jpg";
import camisa2 from "../assets/img/camisa2.jpg";
import camisa3 from "../assets/img/camisa3.jpg";

function Catalogo() {
  const [camisas, setCamisas] = useState([]);
  const [camisaEditar, setCamisaEditar] = useState(null);
  const [carrito, setCarrito] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/api/camisas")
      .then((respuesta) => {
        if (!respuesta.ok) {
          throw new Error("No se pudieron consultar las camisas");
        }
        return respuesta.json();
      })
      .then((datos) => {
        setCamisas(datos);
      })
      .catch((error) => {
        setError(error.message);
      })
      .finally(() => {
        setCargando(false);
      });
  }, []);

  const imagenes = {
    1: camisa1,
    2: camisa2,
    3: camisa3
  };

  const agregarAlCarrito = (producto) => {
    setCarrito((carritoActual) => [...carritoActual, producto]);
  };
  const guardarCamisa = (nuevaCamisa) => {
  fetch("http://localhost:8080/api/camisas", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(nuevaCamisa)
  })
    .then((respuesta) => {
      if (!respuesta.ok) {
        throw new Error("No se pudo guardar la camisa");
      }
      return respuesta.json();
    })
    .then(() => {
      alert("Camisa registrada exitosamente");

      return fetch("http://localhost:8080/api/camisas");
    })
    .then((respuesta) => respuesta.json())
    .then((datos) => {
      setCamisas(datos);
    })
    .catch((error) => {
      alert(error.message);
    });
};
const actualizarCamisa = (id, datosCamisa) => {
  fetch(`http://localhost:8080/api/camisas/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(datosCamisa)
  })
    .then((respuesta) => {
      if (!respuesta.ok) {
        throw new Error("No se pudo actualizar la camisa");
      }

      alert("Camisa actualizada exitosamente");
      setCamisaEditar(null);

      return fetch("http://localhost:8080/api/camisas");
    })
    .then((respuesta) => respuesta.json())
    .then((datos) => {
      setCamisas(datos);
    })
    .catch((error) => {
      alert(error.message);
    });
};
const eliminarCamisa = (id) => {
  const confirmar = window.confirm(
    "¿Estás seguro de que deseas eliminar esta camisa?"
  );

  if (!confirmar) {
    return;
  }

  fetch(`http://localhost:8080/api/camisas/${id}`, {
    method: "DELETE"
  })
    .then((respuesta) => {
      if (!respuesta.ok) {
        throw new Error("No se pudo eliminar la camisa");
      }

      alert("Camisa eliminada exitosamente");

      return fetch("http://localhost:8080/api/camisas");
    })
    .then((respuesta) => respuesta.json())
    .then((datos) => {
      setCamisas(datos);
    })
    .catch((error) => {
      alert(error.message);
    });
};
  const eliminarDelCarrito = (indice) => {
  setCarrito((carritoActual) =>
    carritoActual.filter((producto, index) => index !== indice)
  );
};

const vaciarCarrito = () => {
  setCarrito([]);
};

  if (cargando) {
    return <p>Cargando catálogo...</p>;
  }

  if (error) {
    return <p>Error al cargar: {error}</p>;
  }

  return (
    <section id="catalogo">
      <h2>Nuestro catálogo</h2>
     <FormularioCamisa
  onGuardar={guardarCamisa}
  camisaEditar={camisaEditar}
  onActualizar={actualizarCamisa}
  onCancelarEdicion={() => setCamisaEditar(null)}
/>

      <Carrito
  productos={carrito}
  onEliminar={eliminarDelCarrito}
  onVaciar={vaciarCarrito}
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
