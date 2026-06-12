document.addEventListener("DOMContentLoaded", () => {
    const usuarioLogueado = obtenerUsuarioLogueado();
    if (!usuarioLogueado) {
        window.location.href = "login.html";
        return;
    }

    const listContainer = document.getElementById("conversations-list");
    const chatHeader = document.getElementById("chat-header");
    const messagesArea = document.getElementById("chat-messages");
    const inputForm = document.getElementById("chat-input-form");
    const messageInput = document.getElementById("message-text");

    let chatActivoId = localStorage.getItem("chatActivoId") ? parseInt(localStorage.getItem("chatActivoId")) : null;

    function renderizarListaConversaciones() {
        const conversaciones = obtenerConversaciones();
        // Filtrar donde participás (como comprador o como vendedor)
        const misChats = conversaciones.filter(c => c.buyer_id === usuarioLogueado.id || c.seller_id === usuarioLogueado.id);

        listContainer.innerHTML = "";

        if (misChats.length === 0) {
            listContainer.innerHTML = `<p style="padding:1rem; color:#718096; text-align:center; font-size:0.9rem;">No tenés mensajes activos.</p>`;
            return;
        }

        misChats.forEach(c => {
            const item = document.createElement("div");
            item.className = `chat-item ${c.id === chatActivoId ? 'active' : ''}`;
            
            // Si sos el comprador, el título del chat es el vendedor; si no, es el comprador.
            const nombreInterlocutor = c.buyer_id === usuarioLogueado.id ? c.seller_name : "Comprador interesado";
            const ultimoMsg = c.messages.length > 0 ? c.messages[c.messages.length - 1].content : "Sin mensajes.";

            item.innerHTML = `
                <h4>${nombreInterlocutor}</h4>
                <p><strong>📦 ${c.product_title}</strong>: ${ultimoMsg}</p>
            `;

            item.addEventListener("click", () => {
                chatActivoId = c.id;
                localStorage.setItem("chatActivoId", c.id);
                renderizarListaConversaciones();
                renderizarVentanaChat();
            });

            listContainer.appendChild(item);
        });
    }

    function renderizarVentanaChat() {
        if (!chatActivoId) {
            chatHeader.innerHTML = `<p class="no-chat-selected">Seleccioná un chat para empezar a negociar</p>`;
            messagesArea.innerHTML = "";
            inputForm.style.display = "none";
            return;
        }

        const conversaciones = obtenerConversaciones();
        const chat = conversaciones.find(c => c.id === chatActivoId);

        if (!chat) {
            chatActivoId = null;
            renderizarVentanaChat();
            return;
        }

        inputForm.style.display = "flex";
        const interlocutorName = chat.buyer_id === usuarioLogueado.id ? chat.seller_name : "Comprador";

        // Cabecera del chat con el detonante de negocio (Cerrar Trato / Calificar)
        chatHeader.innerHTML = `
            <div class="chat-header-info">
                <h4>🤝 Trato con: ${interlocutorName}</h4>
                <span>Artículo: ${chat.product_title}</span>
            </div>
            ${
                chat.buyer_id === usuarioLogueado.id
                ? `<button id="btn-cerrar-trato" class="btn-deal">🤝 Cerrar Trato / Calificar</button>`
                : `<span style="font-size:0.85rem; color:#48bb78; font-weight:600;">Esperando confirmación</span>`
            }
        `;

        // Renderizar Mensajes internos
        messagesArea.innerHTML = "";
        chat.messages.forEach(m => {
            const bubble = document.createElement("div");
            const esMio = m.sender_id === usuarioLogueado.id;
            bubble.className = `msg-bubble ${esMio ? 'msg-outbound' : 'msg-inbound'}`;
            bubble.innerHTML = `
                ${m.content}
                <span class="time">${m.sent_at}</span>
            `;
            messagesArea.appendChild(bubble);
        });

        // Auto-scroll al fondo
        messagesArea.scrollTop = messagesArea.scrollHeight;

        // Listener del botón "Cerrar Trato" (Simulación de RatingsModule)
        const btnCerrar = document.getElementById("btn-cerrar-trato");
        if (btnCerrar) {
            btnCerrar.addEventListener("click", () => {
                // Marcar producto como vendido en la base de datos local
                let productos = obtenerProductos();
                let prod = productos.find(p => p.id === chat.product_id);
                if (prod) {
                    prod.status = "Sold";
                    guardarProductos(productos);
                }

                // Guardar los metadatos de la calificación pendiente para que el Perfil sepa a quién calificar
                localStorage.setItem("calificacionPendiente", JSON.stringify({
                    vendedorId: chat.seller_id,
                    vendedorName: chat.seller_name,
                    productoTitle: chat.product_title
                }));

                alert("¡Trato cerrado con éxito! Procedamos a calificar al vendedor para construir su historial de confianza.");
                window.location.href = "perfil.html";
            });
        }
    }

    // Enviar un nuevo mensaje simulado
    inputForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const texto = messageInput.value.trim();
        if (!texto) return;

        let conversaciones = obtenerConversaciones();
        let chat = conversaciones.find(c => c.id === chatActivoId);

        if (chat) {
            chat.messages.push({
                id: Date.now(),
                sender_id: usuarioLogueado.id,
                content: texto,
                sent_at: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
            });
            guardarConversaciones(conversaciones);
            messageInput.value = "";
            renderizarVentanaChat();
            renderizarListaConversaciones();
        }
    });

    // Carga de inicio
    renderizarListaConversaciones();
    renderizarVentanaChat();
});