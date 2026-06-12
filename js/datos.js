// --- BASE DE DATOS SIMULADA (VendeEnCasa) ---

// 1. Usuarios (Basado en tu tabla Users)
const usuariosIniciales = [
    { id: 1, full_name: "Narrod", email: "narrod@vende.com", location: "Managua", role: "USER", is_active: true },
    { id: 2, full_name: "Nerling", email: "nerling@vende.com", location: "Managua", role: "USER", is_active: true },
    { id: 3, full_name: "Cristian", email: "cristian@vende.com", location: "León", role: "USER", is_active: true },
    { id: 4, full_name: "Besis", email: "besis@vende.com", location: "Estelí", role: "ADMIN", is_active: true },
    { id: 5, full_name: "Stefani", email: "stefani@vende.com", location: "Granada", role: "USER", is_active: true }
];

// 2. Productos (Basado en tu tabla Products y ProductImages - Máximo 3 imágenes por producto)
const productosIniciales = [
    {
        id: 101,
        seller_id: 2, // Vendedor: Nerling
        seller_name: "Nerling",
        category: "Electrodomésticos",
        title: "Televisor Smart LG 43 pulgadas",
        description: "Excelente estado, un año de uso. Entrego con control original. Motivo de venta: viaje.",
        condition: "Usado",
        price: 250.00,
        status: "Available",
        location: "Managua",
        images: [
            "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=500", // Portada
            "https://images.unsplash.com/photo-1552975084-6e027cd345c2?w=500",
            "https://images.unsplash.com/photo-1601944179066-297acf60c35b?w=500"
        ]
    },
    {
        id: 102,
        seller_id: 3, // Vendedor: Cristian
        seller_name: "Cristian",
        category: "Muebles",
        title: "Sofá Cama Gris Minimalista",
        description: "Sofá moderno de 3 cuerpos que se convierte en cama. Tela lavable y patas de madera.",
        condition: "Como Nuevo",
        price: 180.00,
        status: "Available",
        location: "León",
        images: [
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500"
        ]
    },
    {
        id: 103,
        seller_id: 5, // Vendedor: Stefani
        seller_name: "Stefani",
        category: "Ropa",
        title: "Chaqueta de Cuero Negra",
        description: "Talla M, estilo motociclista. Forro interior intacto. Cierres funcionales.",
        condition: "Usado",
        price: 45.00,
        status: "Available",
        location: "Granada",
        images: [
            "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500"
        ]
    }
];

// 3. Inicializar LocalStorage si está vacío para que persistan los cambios
if (!localStorage.getItem("usuarios")) {
    localStorage.setItem("usuarios", JSON.stringify(usuariosIniciales));
}
if (!localStorage.getItem("productos")) {
    localStorage.setItem("productos", JSON.stringify(productosIniciales));
}
if (!localStorage.getItem("conversaciones")) {
    localStorage.setItem("conversaciones", JSON.stringify([]));
}
if (!localStorage.getItem("usuarioLogueado")) {
    // Por defecto simulamos que no hay nadie, el login se encargará de esto
    localStorage.setItem("usuarioLogueado", null);
}

// Funciones auxiliares globales para leer de la "BD" rápido desde cualquier script
function obtenerProductos() {
    return JSON.parse(localStorage.getItem("productos"));
}

function guardarProductos(productos) {
    localStorage.setItem("productos", JSON.stringify(productos));
}

function obtenerUsuarioLogueado() {
    return JSON.parse(localStorage.getItem("usuarioLogueado"));
}

function obtenerConversaciones() {
    return JSON.parse(localStorage.getItem("conversaciones"));
}

function guardarConversaciones(conversiones) {
    localStorage.setItem("conversaciones", JSON.stringify(conversiones));
}
