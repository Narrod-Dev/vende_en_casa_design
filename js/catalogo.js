document.addEventListener("DOMContentLoaded", () => {
    // Seguridad básica: Verificar si hay usuario logueado, sino patearlo al login
    if (!obtenerUsuarioLogueado()) {
        window.location.href = "login.html";
        return;
    }

    const grid = document.getElementById("products-grid");
    const selectCategory = document.getElementById("filter-category");
    const selectLocation = document.getElementById("filter-location");
    const inputPrice = document.getElementById("filter-price");
    const btnLimpiar = document.getElementById("btn-limpiar");

    function renderizarCatalogo() {
        const productos = obtenerProductos().filter(p => p.status === "Available");
        const cat = selectCategory.value;
        const loc = selectLocation.value;
        const maxPrice = parseFloat(inputPrice.value);

        grid.innerHTML = "";

        // Filtrado lógico en tiempo de ejecución
        const productosFiltrados = productos.filter(p => {
            if (cat && p.category !== cat) return false;
            if (loc && p.location !== loc) return false;
            if (!isNaN(maxPrice) && p.price > maxPrice) return false;
            return true;
        });

        if (productosFiltrados.length === 0) {
            grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #718096; padding: 2rem;">No se encontraron artículos que coincidan con los filtros.</p>`;
            return;
        }

        productosFiltrados.forEach(p => {
            const card = document.createElement("div");
            card.className = "product-card";
            // Usamos la primera imagen del array como portada (Módulo de subida / ProductImages)
            const portada = p.images && p.images.length > 0 ? p.images[0] : "https://via.placeholder.com/500";

            card.innerHTML = `
                <img src="${portada}" alt="${p.title}" class="product-img">
                <div class="product-info">
                    <span class="product-tag">${p.category}</span>
                    <h3 class="product-title">${p.title}</h3>
                    <p class="product-meta">📍 ${p.location} • Por: ${p.seller_name}</p>
                    <div class="product-footer">
                        <span class="product-price">$${p.price.toFixed(2)}</span>
                        <span class="product-condition">${p.condition}</span>
                    </div>
                </div>
            `;

            // Al hacer clic, guardamos el ID buscado y vamos al detalle
            card.addEventListener("click", () => {
                localStorage.setItem("productoSeleccionadoId", p.id);
                window.location.href = "detalle.html";
            });

            grid.appendChild(card);
        });
    }

    // Escuchar cambios en los inputs para filtrar dinámicamente
    selectCategory.addEventListener("change", renderizarCatalogo);
    selectLocation.addEventListener("change", renderizarCatalogo);
    inputPrice.addEventListener("input", renderizarCatalogo);

    btnLimpiar.addEventListener("click", () => {
        selectCategory.value = "";
        selectLocation.value = "";
        inputPrice.value = "";
        renderizarCatalogo();
    });

    // Carga inicial
    renderizarCatalogo();
});