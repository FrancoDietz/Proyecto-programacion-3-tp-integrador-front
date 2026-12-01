const urlBase = "http://127.0.0.1:3000";

export let productosCarrito = [];

/* funcion para agregar productos al carrito */
export function agregarProductoAlCarrito(id, nombre, precio, imagen) {
    const existente = productosCarrito.find(prod => String(prod.id) === String(id));

    if (existente) {
        existente.cantidad++;
    } else {
        productosCarrito.push({
            id,
            nombre,
            precio,
            imagen,
            cantidad: 1
        });
    }

    renderizarProductosCarrito();
}

/* funcion para aumentar la cantidad de un producto */
export function sumarCantidad(id) {
    const prod = productosCarrito.find(p => String(p.id) === String(id));

    if (prod) {
        prod.cantidad++;
        renderizarProductosCarrito();
    }
}

/* funcion para disminuir la cantidad de un producto */
export function disminuirCantidad(id) {
    const prod = productosCarrito.find(p => String(p.id) === String(id));

    if (!prod) return;

    prod.cantidad--;

    if (prod.cantidad <= 0) {
        eliminarProducto(id);
        return;
    }

    renderizarProductosCarrito();
}

/* funcion para eliminar un producto del carrito */
export function eliminarProducto(id) {
    productosCarrito = productosCarrito.filter(p => String(p.id) !== String(id));
    renderizarProductosCarrito();
}

/* funcion para registrar la venta en la base de datos */
export async function finalizarCompra() {
    if (productosCarrito.length === 0) return;

    const nombreCliente = (sessionStorage.getItem("nombreCliente") || "Cliente").trim();
    const totalPrecio = productosCarrito.reduce(
        (acum, prod) => acum + prod.precio * prod.cantidad,
        0
    );

    const ventaPayload = {
        user_name: nombreCliente,
        total_price: totalPrecio,
        productos: productosCarrito.map(prod => ({
            id: Number(prod.id),
            cantidad: prod.cantidad
        }))
    };

    try {
        const response = await fetch(`${urlBase}/api/sales`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(ventaPayload)
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Error al registrar la compra");
            return;
        }

        alert(`¡Compra registrada con éxito! Venta #${data.saleId} por $${totalPrecio}`);
        productosCarrito = [];
        renderizarProductosCarrito();

    } catch (error) {
        console.error("Error al enviar la compra:", error);
        alert("No se pudo conectar con el servidor para registrar la venta.");
    }
}

/* funcion para mostrar los productos del carrito en el HTML */
export function renderizarProductosCarrito() {
    const contenedor = document.getElementById("productos-carrito");
    if (!contenedor) return;

    contenedor.innerHTML = "";

    if (productosCarrito.length === 0) return;

    let totalGeneral = 0;

    productosCarrito.forEach(prod => {
        const subtotal = prod.precio * prod.cantidad;
        totalGeneral += subtotal;

        const card = document.createElement("div");
        card.classList.add("producto-carrito-card");

        const info = document.createElement("div");
        info.classList.add("producto-carrito-info");

        const img = document.createElement("img");
        img.src = prod.imagen || "";
        img.alt = prod.nombre;

        const datos = document.createElement("div");
        datos.classList.add("producto-carrito-datos");

        const titulo = document.createElement("h4");
        titulo.innerText = prod.nombre;

        const detalle = document.createElement("span");
        detalle.innerText = `Precio: $${prod.precio} | Cantidad: ${prod.cantidad} | Subtotal: $${subtotal}`;

        datos.appendChild(titulo);
        datos.appendChild(detalle);

        info.appendChild(img);
        info.appendChild(datos);

        const botones = document.createElement("div");
        botones.classList.add("producto-carrito-botones");

        const btnDisminuir = document.createElement("button");
        btnDisminuir.type = "button";
        btnDisminuir.classList.add("btn-menos");
        btnDisminuir.innerText = "-";
        btnDisminuir.addEventListener("click", () => disminuirCantidad(prod.id));

        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.classList.add("btn-quitar");
        btnEliminar.innerText = "Eliminar";
        btnEliminar.addEventListener("click", () => eliminarProducto(prod.id));

        const btnSumar = document.createElement("button");
        btnSumar.type = "button";
        btnSumar.classList.add("btn-mas");
        btnSumar.innerText = "+";
        btnSumar.addEventListener("click", () => sumarCantidad(prod.id));

        botones.appendChild(btnDisminuir);
        botones.appendChild(btnEliminar);
        botones.appendChild(btnSumar);

        card.appendChild(info);
        card.appendChild(botones);

        contenedor.appendChild(card);
    });

    /* resumen total y boton comprar del carrito */
    const resumenCompra = document.createElement("div");
    resumenCompra.classList.add("carrito-resumen-compra");

    const textoTotal = document.createElement("span");
    textoTotal.classList.add("carrito-total");
    textoTotal.innerText = `Total: $${totalGeneral}`;

    const btnConfirmarCompra = document.createElement("button");
    btnConfirmarCompra.type = "button";
    btnConfirmarCompra.classList.add("btn-finalizar-compra");
    btnConfirmarCompra.innerText = "Comprar";
    btnConfirmarCompra.addEventListener("click", finalizarCompra);

    resumenCompra.appendChild(textoTotal);
    resumenCompra.appendChild(btnConfirmarCompra);
    contenedor.appendChild(resumenCompra);
}