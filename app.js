const nombreInput = document.getElementById("nombre");
const tipoSelect = document.getElementById("tipo");
const agregarBtn = document.getElementById("agregarBtn");
const formAgregar = document.getElementById("formAgregar");
const listaGrid = document.getElementById("listaGrid");
const listaContainer = document.getElementById("listaContainer");
const crearEquiposBtn = document.getElementById("crearEquiposBtn");
const limpiarBtn = document.getElementById("limpiarBtn");
const equiposDiv = document.getElementById("equipos");
const equipo1Ul = document.getElementById("equipo1");
const equipo2Ul = document.getElementById("equipo2");
const remezclarBtn = document.getElementById("remezclarBtn");
const errorMsg = document.getElementById("errorMsg");

let jugadores = JSON.parse(sessionStorage.getItem("jugadores")) || [];

remezclarBtn.classList.add("hidden");
renderLista();

// Función común para agregar jugador
function agregarJugador() {
   errorMsg.textContent = "";
   const nombre = formatearNombre(nombreInput.value.trim());
   const tipo = tipoSelect.value;

   if (!nombre) {
      errorMsg.textContent = "Ingrese un nombre válido.";
      return;
   }

   if (jugadores.length >= 16) {
      errorMsg.textContent = "No se pueden agregar más de 16 jugadores.";
      return;
   }

   const arqueros = jugadores.filter(j => j.tipo === "arquero").length;
   if (tipo === "arquero" && arqueros >= 2) {
      errorMsg.textContent = "Solo se permiten 2 arqueros.";
      return;
   }

   jugadores.push({ nombre, tipo });
   sessionStorage.setItem("jugadores", JSON.stringify(jugadores));
   nombreInput.value = "";
   renderLista();
}

// Eventos
agregarBtn.addEventListener("click", agregarJugador);

nombreInput.addEventListener("keydown", (e) => {
   if (e.key === "Enter") {
      e.preventDefault();
      agregarJugador();
   }
});

limpiarBtn.addEventListener("click", () => {
   jugadores = [];
   sessionStorage.removeItem("jugadores");
   renderLista();
   equiposDiv.classList.add("hidden");
   crearEquiposBtn.classList.remove("hidden");
   remezclarBtn.classList.add("hidden");
});

crearEquiposBtn.addEventListener("click", () => {
   generarEquipos();
   equiposDiv.classList.remove("hidden");
   listaContainer.classList.add("hidden");
   crearEquiposBtn.classList.add("hidden");
   remezclarBtn.classList.remove("hidden");
});

remezclarBtn.addEventListener("click", () => {
   generarEquipos();
});

function renderLista() {
   listaGrid.innerHTML = "";

   if (jugadores.length === 0) {
      listaContainer.classList.add("hidden");
   } else {
      listaContainer.classList.remove("hidden");
   }

   const col1 = document.createElement("ul");
   const col2 = document.createElement("ul");
   col1.className = "bg-white rounded-2xl shadow-md p-4 space-y-2";
   col2.className = "bg-white rounded-2xl shadow-md p-4 space-y-2";

   jugadores.forEach((j, i) => {
      const li = document.createElement("li");
      li.className = "p-2 bg-gray-50 rounded-lg border text-sm flex justify-between items-center";
      li.innerHTML = `
          <span>${i + 1}. ${j.nombre} (${j.tipo[0].toUpperCase()})</span>
          <button title="Borrar jugador" class="eliminar bg-red-500 hover:bg-red-600 text-white text-xs px-2 py-1 rounded" data-index="${i}">
            <i class='bx bx-trash'></i>
          </button>
        `;
      if (i < 8) col1.appendChild(li);
      else col2.appendChild(li);
   });

   if (jugadores.length > 8) {
      listaGrid.className = "grid grid-cols-2 gap-4";
      listaGrid.appendChild(col1);
      listaGrid.appendChild(col2);
   } else {
      listaGrid.className = "grid grid-cols-1";
      listaGrid.appendChild(col1);
   }

   // Habilitar / deshabilitar arquero
   const arqueros = jugadores.filter(j => j.tipo === "arquero").length;
   tipoSelect.querySelector("option[value='arquero']").disabled = arqueros >= 2;

   // Habilitar crear equipos
   crearEquiposBtn.disabled = jugadores.length < 10;

   // Mostrar u ocultar formulario de carga
   formAgregar.classList.toggle("hidden", jugadores.length >= 16);
   errorMsg.classList.toggle("hidden", jugadores.length >= 16);

   // Listener de borrado
   document.querySelectorAll(".eliminar").forEach(btn => {
      btn.addEventListener("click", (e) => {
         const index = e.currentTarget.dataset.index;
         jugadores.splice(index, 1);
         sessionStorage.setItem("jugadores", JSON.stringify(jugadores));
         renderLista();
      });
   });
}

function generarEquipos() {
   if (jugadores.length < 10 || jugadores.length > 16) {
      errorMsg.textContent = "La lista debe tener entre 10 y 16 jugadores.";
      return;
   }

   const copia = [...jugadores].sort(() => Math.random() - 0.5);
   const mitad = Math.floor(copia.length / 2);
   let equipo1 = copia.slice(0, mitad);
   let equipo2 = copia.slice(mitad);

   const arqueros1 = equipo1.filter(j => j.tipo === "arquero").length;
   const arqueros2 = equipo2.filter(j => j.tipo === "arquero").length;

   if (arqueros1 === 2 || arqueros2 === 2) {
      const equipoGrande = arqueros1 === 2 ? equipo1 : equipo2;
      const equipoChico = arqueros1 === 2 ? equipo2 : equipo1;
      const arquero = equipoGrande.find(j => j.tipo === "arquero");
      const jugador = equipoChico.find(j => j.tipo === "jugador");
      if (arquero && jugador) {
         equipoGrande.splice(equipoGrande.indexOf(arquero), 1, jugador);
         equipoChico.splice(equipoChico.indexOf(jugador), 1, arquero);
      }
   }

   equipo1.sort((a, b) => a.tipo === "arquero" ? -1 : 1);
   equipo2.sort((a, b) => a.tipo === "arquero" ? -1 : 1);

   renderEquipos(equipo1, equipo2);
}

function renderEquipos(e1, e2) {
   equipo1Ul.innerHTML = "";
   equipo2Ul.innerHTML = "";
   e1.forEach(j => {
      const li = document.createElement("li");
      li.className = "p-2 bg-gray-50 rounded-lg border";
      li.textContent = `${j.nombre} (${j.tipo[0].toUpperCase()})`;
      equipo1Ul.appendChild(li);
   });
   e2.forEach(j => {
      const li = document.createElement("li");
      li.className = "p-2 bg-gray-50 rounded-lg border";
      li.textContent = `${j.nombre} (${j.tipo[0].toUpperCase()})`;
      equipo2Ul.appendChild(li);
   });
}

function formatearNombre(nombre) {
   return nombre
      .split(" ")
      .filter(Boolean)
      .map(p => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
      .join(" ");
}