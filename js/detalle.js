document.addEventListener("DOMContentLoaded", () => {
    const usuarioLogueado = obtenerUsuarioLogueado();
    if (!usuarioLogueado) {
        window.location.href = "login.html";
        return;
    }

    const container = document.getElementById("detail-container");
    const productoId = parseInt(localStorage.getItem("productoSeleccionadoId"));

    // Buscar el producto en la simulación
    const producto = obtenerProductos().find(p => p.id === productoId);

    if (!producto) {
        container.innerHTML = `<p style="text-align:center; color:var(--danger-color);">Error: El artículo solicitado no existe o fue removido.</p>`;
        return;
    }

    // Renderizar la vista del producto (Maneja hasta 3 imágenes relacionales)
    const tieneImagenes = producto.images && producto.images.length > 0;
    const imagenPrincipal = tieneImagenes ? producto.images[0] : "https://via.placeholder.com/500";
    
    let thumbnailsHTML = "";
    if (tieneImagenes && producto.images.length > 1) {
        producto.images.forEach((img, index) => {
            thumbnailsHTML += `<img src="${img}" class="thumb-img ${index === 0 ? 'active' : ''}" data-index="${index}" alt="Miniatura">`;
        });
    }

    container.innerHTML = `
        <div class="gallery-container">
            <img src="${imagenPrincipal}" id="view-main-image" class="main-image" alt="${producto.title}">
            <div class="thumbnails-grid">
                ${thumbnailsHTML}
            </div>
        </div>
        <div class="info-container">
            <span class="info-category">${producto.category}</span>
            <h1 class="info-title">${producto.title}</h1>
            <div class="info-price">$${producto.price.toFixed(2)}</div>
            
            <div class="info-meta-box">
                <div>📍 <strong>Ubicación de entrega:</strong> ${producto.location}</div>
                <div>🏷️ <strong>Estado del artículo:</strong> ${producto.condition}</div>
                <div>👤 <strong>Vendedor:</strong> ${producto.seller_name}</div>
            </div>

            <p class="info-description">${producto.description}</p>
            
            ${
                producto.seller_id === usuarioLogueado.id 
                ? `<div style="text-align:center; color:#718096; font-weight:600; padding:1rem; border:1px dashed #cbd5e0;">Este artículo es tuyo</div>`
                : `<button id="btn-contactar" class="btn-contact">💬 Contactar al Vendedor</button>`
            }
        </div>
    `;

    // Lógica para cambiar de imagen al tocar las miniaturas
    const mainImg = document.getElementById("view-main-image");
    const thumbs = document.querySelectorAll(".thumb-img");
    thumbs.forEach(t => {
        t.addEventListener("click", (e) => {
            thumbs.forEach(thumb => thumb.classList.remove("active"));
            e.target.classList.add("active");
            mainImg.src = producto.images[e.target.dataset.index];
        });
    });

    // Lógica del Módulo de Mensajería: Simular creación de conversación ("Estilo WhatsApp")
    const btnContactar = document.getElementById("btn-contactar");
    if (btnContactar) {
        btnContactar.addEventListener("click", () => {
            let conversaciones = obtenerConversaciones();
            
            // Comprobamos si ya existe un chat abierto por este comprador para este producto específico
            let conv = conversaciones.find(c => c.product_id === producto.id && c.buyer_id === usuarioLogueado.id);
            
            if (!conv) {
                // Si no existe, creamos el registro simulando la tabla 'Conversations'
                conv = {
                    id: Date.now(), // ID incremental simulado
                    product_id: producto.id,
                    product_title: producto.title,
                    buyer_id: usuarioLogueado.id,
                    seller_id: producto.seller_id,
                    seller_name: producto.seller_name,
                    messages: [
                        {
                            id: 1,
                            sender_id: producto.seller_id,
                            content: `¡Hola, ${usuarioLogueado.full_name}! Vi que te interesó mi '${producto.title}'. ¿De qué zona sos para que coordinemos el trato de forma directa?`,
                            sent_at: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
                        }
                    ]
                };
                conversaciones.push(conv);
                guardarConversaciones(conversaciones);
            }
            
            // Guardamos cuál es el chat activo en la sesión y saltamos a la pantalla de mensajería
            localStorage.setItem("chatActivoId", conv.id);
            window.location.href = "chat.html";
        });
    }
});