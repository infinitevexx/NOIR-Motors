


const carsGrid = document.getElementById("carsGrid");
function renderCars(items) {
    carsGrid.innerHTML = items.map(car => `
        <article class="car-card">
            <img class="car-image" src="${car.image}" alt="${car.brand} ${car.name}" loading="lazy">
            <div class="car-info">

                <span class="car-brand">${car.brand}</span>
                <h3>${car.name}</h3>
                <p>${car.year} · ${car.mileage.toLocaleString()} km</p>

                <div class="car-specs">
                    <span>${car.engine}</span>
                    <span>${car.power} PS</span>
                    <span>${car.fuel}</span>
                </div>

                <h4>€${car.price.toLocaleString("en-US")}</h4>
<a class="view-car" href="vehicle.html?id=${car.id}">
    View Vehicle →
</a>
                
            </div>
        </article>
    `).join("");
}

renderCars(cars);


const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", isOpen);
});

navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

document.getElementById('favoritesBtn').addEventListener('click', () => location.href = 'favorites.html');

document.getElementById('contactForm').addEventListener('submit', e => { e.preventDefault(); document.getElementById('contactStatus').textContent = 'Demo completed. No message was sent.'; e.target.reset(); });


// SCROLL REVEAL

const scrollObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");

                scrollObserver.unobserve(entry.target);
            }
        });
    },
    {
        threshold: 0.1
    }
);

const revealElements = document.querySelectorAll(`
    .section-heading > *,
    .car-card,
    .about > *,
    .contact-section > div > *,
    .contact-section form,
    .site-footer > *
`);

revealElements.forEach(element => {
    element.classList.add("reveal");

    const siblings = Array.from(
        element.parentElement.children
    );

    const index = siblings.indexOf(element);

    element.style.setProperty(
        "--reveal-delay",
        `${index * 0.12}s`
    );

    scrollObserver.observe(element);
});
