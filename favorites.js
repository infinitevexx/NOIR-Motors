
const favorites = JSON.parse(
    localStorage.getItem("favorites")
) || [];

const favoritesGrid = document.getElementById("favoritesGrid");

const favoriteCars = cars.filter(car =>
    favorites.includes(car.id)
);

favoritesGrid.innerHTML = favoriteCars.map((car, index) => `
    <article class="car-card"
        style="--card-delay: ${index * 0.12}s">

        <img class="car-image" src="${car.image}"
            alt="${car.name}">

        <div class="car-info">
            <span class="car-brand">${car.brand}</span>
            <h3>${car.name}</h3>
            <p>${car.year}</p>
            <h4>€${car.price.toLocaleString("en-US")}</h4>

            <a class="view-car" href="vehicle.html?id=${car.id}">
                View Vehicle →
            </a>

            <button class="remove-favorite" data-id="${car.id}">
                Remove from Favorites
            </button>
        </div>
    </article>
`).join("");

// EMPTY FAVORITES

function showEmptyFavorites() {
    favoritesGrid.innerHTML = `
        <div class="empty-favorites">
            <h2>No favorites yet.</h2>
            <p>Discover your next exceptional vehicle.</p>
            <a href="index.html#inventory">
                Explore Inventory →
            </a>
        </div>
    `;
}

if (favoriteCars.length === 0) {
    showEmptyFavorites();
}

// REMOVE FAVORITE ANIMATION

document.querySelectorAll(".remove-favorite").forEach(button => {
    button.addEventListener("click", () => {
        const id = Number(button.dataset.id);
        const card = button.closest(".car-card");

        const updatedFavorites = JSON.parse(
            localStorage.getItem("favorites") || "[]"
        ).filter(favoriteId => favoriteId !== id);

        localStorage.setItem(
            "favorites",
            JSON.stringify(updatedFavorites)
        );

        button.disabled = true;
        card.classList.add("removing");

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        setTimeout(() => {
            card.remove();

            if (!favoritesGrid.querySelector(".car-card")) {
                showEmptyFavorites();
            }
        }, reducedMotion ? 0 : 450);
    });
});

// FOOTER REVEAL

const footerObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            footerObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.1
});

document.querySelectorAll(".site-footer > *").forEach((element, index) => {
    element.classList.add("reveal");

    element.style.setProperty(
        "--reveal-delay",
        `${index * 0.12}s`
    );

    footerObserver.observe(element);
});

// MOBILE MENU

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", isOpen);
});
