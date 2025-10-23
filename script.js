// Estructura de datos en localStorage
let clientes = JSON.parse(localStorage.getItem('clientes')) || {};
let clienteActual = null;

const listaClientes = document.getElementById('listaClientes');
const listaProductos = document.getElementById('listaProductos');
const listaPagos = document.getElementById('listaPagos');
const nombreSeleccionado = document.getElementById('nombreSeleccionado');
const formProducto = document.getElementById('formProducto');
const resumen = document.getElementById('resumen');
const totalCliente = document.getElementById('totalCliente');
const buscarCliente = document.getElementById('buscarCliente');

/* === AGREGAR CLIENTE === */
document.getElementById('agregarCliente').addEventListener('click', () => {
  const nombre = document.getElementById('nombreCliente').value.trim();
  if (!nombre) return alert("Escribí un nombre.");
  
  if (!clientes[nombre]) {
    clientes[nombre] = {
      productos: [],
      pagos: [],
      createdAt: new Date().toISOString()
    };
    guardarDatos();
    mostrarClientes();
    document.getElementById('nombreCliente').value = "";
  } else {
    alert("Ese cliente ya existe.");
  }
});

/* === MOSTRAR CLIENTES === */
function mostrarClientes(filtro = "") {
  listaClientes.innerHTML = "";
  Object.keys(clientes)
    .filter(nombre => nombre.toLowerCase().includes(filtro.toLowerCase()))
    .sort()
    .forEach(nombre => {
      const li = document.createElement('li');
      
      const nombreSpan = document.createElement('span');
      nombreSpan.textContent = nombre;
      nombreSpan.style.cursor = 'pointer';
      nombreSpan.onclick = () => seleccionarCliente(nombre);
      
      const btnEliminar = document.createElement('button');
      btnEliminar.textContent = '✕';
      btnEliminar.className = 'btn-eliminar-cliente';
      btnEliminar.title = 'Eliminar cliente';
      btnEliminar.onclick = (e) => {
        e.stopPropagation();
        eliminarCliente(nombre);
      };
      
      li.appendChild(nombreSpan);
      li.appendChild(btnEliminar);
      listaClientes.appendChild(li);
    });
}

/* === ELIMINAR CLIENTE === */
function eliminarCliente(nombre) {
  if (!confirm(`¿Seguro que querés eliminar a ${nombre}? Se borrarán todos sus productos y pagos.`)) return;
  
  delete clientes[nombre];
  guardarDatos();
  mostrarClientes();
  
  // Si el cliente eliminado era el actual, limpiar vista
  if (clienteActual === nombre) {
    clienteActual = null;
    nombreSeleccionado.textContent = "Selecciona un cliente";
    formProducto.classList.add('oculto');
    resumen.classList.add('oculto');
    listaProductos.innerHTML = "";
    listaPagos.innerHTML = "";
  }
}

/* === BUSCAR CLIENTE === */
buscarCliente.addEventListener('input', (e) => {
  mostrarClientes(e.target.value);
});

/* === SELECCIONAR CLIENTE === */
function seleccionarCliente(nombre) {
  clienteActual = nombre;
  nombreSeleccionado.textContent = `Cuenta de ${nombre}`;
  formProducto.classList.remove('oculto');
  resumen.classList.remove('oculto');
  mostrarProductos();
  mostrarPagos();
}

/* === MOSTRAR PRODUCTOS === */
function mostrarProductos() {
  listaProductos.innerHTML = "";
  let total = 0;
  
  const productos = clientes[clienteActual].productos;
  productos.forEach((p, i) => {
    total += Number(p.monto || 0);
    const li = document.createElement('li');
    li.innerHTML = `
      <div>
        <strong>${escapeHtml(p.descripcion)}</strong><br>
        <small>${p.fecha || ""}</small> - <b>$${Number(p.monto).toFixed(2)}</b>
      </div>
      <div>
        <button class="btn-editar" onclick="editarProducto(${i})">✏️</button>
        <button class="btn-eliminar" onclick="eliminarProducto(${i})">X</button>
      </div>
    `;
    listaProductos.appendChild(li);
  });
  
  totalCliente.textContent = `$${total.toFixed(2)}`;
}

/* === MOSTRAR PAGOS === */
function mostrarPagos() {
  listaPagos.innerHTML = "";
  const pagos = clientes[clienteActual].pagos || [];

  // Mostrar del más reciente al más antiguo
  pagos.slice().reverse().forEach((p, idx) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span>${p.fecha || ""} - ${p.tipo.toUpperCase()} - $${p.monto}</span>
        <button class="btn-eliminar" onclick="eliminarPago(${pagos.length - 1 - idx})">🗑️</button>
      </div>
    `;
    listaPagos.appendChild(li);
  });
}

/* === ELIMINAR UN PAGO INDIVIDUAL === */
function eliminarPago(index) {
  if (!clienteActual) return;
  if (!confirm("¿Seguro que querés eliminar este registro de pago?")) return;

  clientes[clienteActual].pagos.splice(index, 1);
  guardarDatos();
  mostrarPagos();
  alert("Pago eliminado del historial ✅");
}


/* === AGREGAR PRODUCTO === */
document.getElementById('agregarProducto').addEventListener('click', () => {
  if (!clienteActual) return alert("Seleccioná un cliente primero.");
  
  const descripcion = document.getElementById('descripcion').value.trim();
  const monto = parseFloat(document.getElementById('monto').value);
  const fecha = new Date().toLocaleDateString("es-AR");
  
  if (!descripcion || isNaN(monto)) return alert("Completá los campos.");
  
  clientes[clienteActual].productos.push({
    descripcion,
    monto,
    fecha,
    createdAt: new Date().toISOString()
  });
  
  guardarDatos();
  mostrarProductos();
  
  document.getElementById('descripcion').value = "";
  document.getElementById('monto').value = "";
});

/* === EDITAR PRODUCTO === */
function editarProducto(index) {
  const producto = clientes[clienteActual].productos[index];
  const nuevaDesc = prompt("Nueva descripción:", producto.descripcion);
  const nuevoMonto = parseFloat(prompt("Nuevo monto:", producto.monto));
  
  if (!nuevaDesc || isNaN(nuevoMonto)) return alert("Datos inválidos.");
  
  clientes[clienteActual].productos[index] = {
    ...producto,
    descripcion: nuevaDesc,
    monto: nuevoMonto
  };
  
  guardarDatos();
  mostrarProductos();
}

/* === ELIMINAR PRODUCTO === */
function eliminarProducto(index) {
  if (!confirm("¿Eliminar este producto?")) return;
  
  clientes[clienteActual].productos.splice(index, 1);
  guardarDatos();
  mostrarProductos();
}

/* === PAGAR PARTE === */
document.getElementById('btnPagar').addEventListener('click', () => {
  if (!clienteActual) return alert("Seleccioná un cliente primero.");
  
  const pago = parseFloat(document.getElementById('pagoParcial').value);
  if (isNaN(pago) || pago <= 0) return alert("Ingresá un monto válido.");
  
  let deudaRestante = pago;
  const productos = clientes[clienteActual].productos;
  
  for (let i = 0; i < productos.length && deudaRestante > 0; i++) {
    let item = productos[i];
    
    if (deudaRestante >= item.monto) {
      deudaRestante -= item.monto;
      productos.splice(i, 1);
      i--;
    } else {
      item.monto -= deudaRestante;
      deudaRestante = 0;
    }
  }
  
  // Registrar pago parcial
  if (!clientes[clienteActual].pagos) clientes[clienteActual].pagos = [];
  clientes[clienteActual].pagos.push({
    monto: pago,
    tipo: "parcial",
    fecha: new Date().toLocaleDateString("es-AR"),
    createdAt: new Date().toISOString()
  });
  
  guardarDatos();
  mostrarProductos();
  mostrarPagos();
  document.getElementById('pagoParcial').value = "";
});

/* === PAGAR TODO === */
document.getElementById('btnPagarTodo').addEventListener('click', () => {
  if (!clienteActual) return alert("Seleccioná un cliente primero.");
  if (!clientes[clienteActual].productos.length) return alert("No hay productos en la cuenta.");
  if (!confirm("¿Seguro que querés pagar toda la cuenta?")) return;
  
  // Calcular total de la deuda
  let totalDeuda = 0;
  clientes[clienteActual].productos.forEach(p => {
    totalDeuda += Number(p.monto || 0);
  });
  
  // Vaciar productos
  clientes[clienteActual].productos = [];
  
  // Registrar pago total
  if (!clientes[clienteActual].pagos) clientes[clienteActual].pagos = [];
  clientes[clienteActual].pagos.push({
    monto: totalDeuda,
    tipo: "total",
    fecha: new Date().toLocaleDateString("es-AR"),
    createdAt: new Date().toISOString()
  });
  
  guardarDatos();
  mostrarProductos();
  mostrarPagos();
  alert("Cuenta pagada completamente ✅");
});

/* === REINICIAR HISTORIAL DE PAGOS === */
document.getElementById('btnReiniciarHistorial').addEventListener('click', () => {
  if (!clienteActual) return alert("Seleccioná un cliente primero.");
  if (!confirm("¿Seguro que querés eliminar todo el historial de pagos? Esta acción no se puede deshacer.")) return;
  
  clientes[clienteActual].pagos = [];
  guardarDatos();
  mostrarPagos();
  alert("Historial de pagos eliminado ✅");
});

/* === GUARDAR EN LOCALSTORAGE === */
function guardarDatos() {
  localStorage.setItem('clientes', JSON.stringify(clientes));
}

/* === ESCAPE HTML === */
function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (m) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])
  );
}

/* === INICIALIZAR === */
mostrarClientes();

