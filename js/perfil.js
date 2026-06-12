document.addEventListener("DOMContentLoaded", () => {
    const usuarioLogueado = obtenerUsuarioLogueado();
    if (!usuarioLogueado) {
        window.location.href = "login.html";
        return;
    }

    // 1. Rellenar datos estáticos del perfil lateral
    document.getElementById("user-name").textContent = usuarioLogueado.full_name;
    document.getElementById("user-email").textContent = usuarioLogueado.email;
    
    const roleBadge = document.getElementById("user-role");
    roleBadge.textContent = usuarioLogueado.role;
    if (usuarioLogueado.role === "ADMIN") {
        // CORRECCIÓN: Pasamos el color como un string directo de Hexadecimal o CSS válido
        roleBadge.style.backgroundColor = "#f56565"; 
        roleBadge.style.color = "white";
    }

    // 2. Comprobar si venimos de "Cerrar Trato" para disparar el RatingsModule automáticamente
    const calificacionPendiente = localStorage.getItem("calificacionPendiente");
    const modal = document.getElementById("rating-modal");

    if (calificacionPendiente) {
        const datosCalificar = JSON.parse(calificacionPendiente);
        document.getElementById("modal-target-text").textContent = `¿Cómo calificarías tu interacción con ${datosCalificar.vendedorName} por el artículo "${datosCalificar.productoTitle}"?`;
        modal.style.display = "flex"; // Abrir modal flotante
    }

    // Procesar el envío del formulario de estrellas
    document.getElementById("rating-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const score = document.getElementById("rating-score").value;
        const comment = document.getElementById("rating-comment").value.trim();

        alert(`¡Valoración de ${score} estrellas enviada con éxito! Comentario guardado para construir el historial de reputación del vendedor.`);
        
        // Limpiamos la alerta pendiente y ocultamos el modal
        localStorage.removeItem("calificacionPendiente");
        modal.style.display = "none";
    });

    // 3. Módulo de Moderación / Administración Básica (Diferenciación de roles técnicos)
    const contentArea = document.getElementById("dynamic-content-area");

    if (usuarioLogueado.role === "ADMIN") {
        // Si entra Besis, se transforma la pantalla en la consola de moderador para borrar publicaciones del catálogo
        contentArea.innerHTML = `
            <h3>Panel de Administración Básica (Moderador)</h3>
            <p style="color:#718096; margin-bottom: 1.5rem;">Como administrador tenés permiso para eliminar publicaciones que infrinjan los términos locales.</p>
            <div id="admin-moderation-list"></div>
        `;
        
        renderizarPanelModerador();
    } else {
        // Usuario común: Ver sus propios anuncios simulados
        contentArea.innerHTML = `
            <h3>Tus Publicaciones Activas</h3>
            <div class="publications-list">
                <p style="color:#718096; text-align:center; padding:1rem; border:1px dashed #cbd5e0;">No tenés productos publicados para vender en este momento.</p>
            </div>
        `;
    }

    function renderizarPanelModerador() {
        const listContainer = document.getElementById("admin-moderation-list");
        const productos = obtenerProductos();

        listContainer.innerHTML = "";

        if (productos.length === 0) {
            listContainer.innerHTML = `<p style="color:#718096;">No quedan anuncios en la plataforma.</p>`;
            return;
        }

        productos.forEach(p => {
            const row = document.createElement("div");
            row.className = "admin-item";
            row.innerHTML = `
                <div class="admin-item-info">
                    <h4>${p.title}</h4>
                    <p>Vendedor: <strong>${p.seller_name}</strong> | Estado actual: <strong>${p.status}</strong> | Precio: $${p.price}</p>
                </div>
                <button class="btn-delete-admin" data-id="${p.id}">❌ Dar de Baja</button>
            `;
            listContainer.appendChild(row);
        });

        // Eventos para borrar anuncios de la simulación
        const botonesBorrar = document.querySelectorAll(".btn-delete-admin");
        botonesBorrar.forEach(btn => {
            btn.addEventListener("click", (e) => {
                const idBorrar = parseInt(e.target.dataset.id);
                if (confirm("¿Estás seguro de que deseas eliminar permanentemente esta publicación del catálogo público por infracción?")) {
                    let listaActualizada = obtenerProductos().filter(p => p.id !== idBorrar);
                    guardarProductos(listaActualizada);
                    renderizarPanelModerador(); // Refrescar vista de admin inmediatamente
                }
            });
        });
    }
});