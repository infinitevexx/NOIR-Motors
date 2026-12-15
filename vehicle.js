
const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));
const car = cars.find(car => car.id === id);

const model = document.getElementById("vehicleModel");
const paintContainer = document.getElementById("paintOptions");
const preview = document.getElementById("conceptPreview");
const gallery = document.getElementById("vehicleGallery");

const paintOptions = [
    { name: "Alpine White", color: "#ffffff", price: 0, file: "white" },
    { name: "Black Sapphire", color: "#080808", price: 1200, file: "black" },
    { name: "Matte Black", color: "#151515", price: 2500, file: "matte" },
    { name: "Silver Metallic", color: "#a5a5a5", price: 1500, file: "silver" },
    { name: "Midnight Blue", color: "#10254a", price: 1800, file: "blue" },
    { name: "Bordeaux Red", color: "#650d1b", price: 1800, file: "red" }
];

const carFiles = {
    "bmw-m4": "bmw m4",
    "bmw-m5": "bmw m5",
    "audi-rs7": "audi rs7",
    "bugatti-veyron": "bugatti",
    "mercedes-c63": "mercedes-benz",
    "porsche-panamera": "porsche panamera turbo"
};

let selectedPaint = 1;

function paintImage(index) {
    const imageName = car.image
        .split("/")
        .pop()
        .replace(/\.[^.]+$/, "");

    const carName = carFiles[imageName];
    const color = paintOptions[index].file;

    if (carName === "bmw m5" && color === "silver") {
        return "images/colors/mbw m5 silver.png";
    }

    return `images/colors/${carName} ${color}.png`;
}

// VEHICLE INFORMATION

if (car) {
    document.getElementById("vehicleName").textContent =
        `${car.brand} ${car.name}`;

    model.src = car.model;

    model.maxCameraOrbit =
        car.maxCameraOrbit || "auto auto 100%";

    model.cameraOrbit =
        car.cameraOrbit || "215deg 85deg 75%";

    model.fieldOfView =
        car.fieldOfView || "25deg";

    document.getElementById("vehicleSpecs").innerHTML = `
        <div>Year: ${car.year}</div>
        <div>Engine: ${car.engine}</div>
        <div>Power: ${car.power} PS</div>
        <div>Mileage: ${car.mileage.toLocaleString()} km</div>
        <div>Fuel: ${car.fuel}</div>
    `;

    document.getElementById("vehicleDescription").textContent =
        car.description ||
        `${car.brand} ${car.name} — Power, precision and presence.`;
} else {
    document.getElementById("vehicleName").textContent =
        "Vehicle not found";
}

// EXTERIOR PAINT OPTIONS

paintContainer.innerHTML = `
    <details class="config-section" open>
        <summary>
            Exterior paint
            <small id="selected-paint">
                Black Sapphire
            </small>
        </summary>

        <div class="paint-grid">
            ${paintOptions.map((option, index) => `
                <button
                    type="button"
                    class="paint-option ${index === selectedPaint ? "active" : ""}"
                    data-index="${index}"
                    aria-pressed="${index === selectedPaint}"
                >
                    <span
                        class="paint-swatch"
                        style="background:${option.color}"
                    ></span>

                    <span>${option.name}</span>

                    <small>
                        +€${option.price.toLocaleString("en-US")}
                    </small>
                </button>
            `).join("")}
        </div>
    </details>
`;

// UPDATE PRICE

function updateTotalPrice() {
    const total = car.price + paintOptions[selectedPaint].price;

    const value = `€${total.toLocaleString("en-US")}`;

    document.getElementById("vehiclePrice").textContent = value;
    document.getElementById("configPrice").textContent = value;
}

// UPDATE 3D MODEL COLOR

function updateModelColor() {
    if (!model.model) return;

    const option = paintOptions[selectedPaint];

    if (car.id === 6) {
        const materials = model.model.materials;

        materials[18].pbrMetallicRoughness
            .baseColorTexture.setTexture(null);

        materials[20].pbrMetallicRoughness
            .setBaseColorFactor("#151515");
    }

    for (const index of car.bodyMaterials || []) {
        const material = model.model.materials[index];

        if (!material) continue;

        const pbr = material.pbrMetallicRoughness;

        pbr.setBaseColorFactor(option.color);

        pbr.setRoughnessFactor(
            selectedPaint === 2 ? 0.8 : 0.3
        );
    }
}

// UPDATE CONFIGURATION

function updateConfiguration() {
    if (!car) return;

    const option = paintOptions[selectedPaint];

    document.getElementById("selected-paint").textContent =
        option.name;

    preview.src = paintImage(selectedPaint);

    preview.alt =
        `${car.brand} ${car.name} — ${option.name}`;

    document.getElementById("previewCaption").textContent =
        `Exterior preview · ${option.name}`;

    paintContainer.querySelectorAll(".paint-option")
        .forEach(button => {
            const active =
                Number(button.dataset.index) === selectedPaint;

            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", active);
        });

    gallery.querySelectorAll(".gallery-tile")
        .forEach((tile, index) => {
            const active = index === selectedPaint;

            tile.classList.toggle("active", active);
            tile.setAttribute("aria-pressed", active);

            tile.style.outline =
                active ? "2px solid #ffffff" : "";
        });

    updateTotalPrice();
    updateModelColor();
}

// PAINT BUTTONS

paintContainer.addEventListener("click", event => {
    const button = event.target.closest(".paint-option");

    if (!button) return;

    selectedPaint = Number(button.dataset.index);

    updateConfiguration();
});

// 3D MODEL LOADING

model.addEventListener("load", () => {
    if (car) updateModelColor();
});

// VEHICLE GALLERY

if (car) {
    gallery.innerHTML = `
        <h2>Vehicle Gallery</h2>

        <div class="gallery-grid"></div>
    `;

    const grid = gallery.querySelector(".gallery-grid");

    paintOptions.forEach((option, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "gallery-tile";

        button.innerHTML = `
            <img
                src="${paintImage(index)}"
                alt="${car.brand} ${car.name} — ${option.name}"
                loading="lazy"
            >

            <span>${option.name}</span>
        `;

        button.addEventListener("click", () => {
            selectedPaint = index;

            updateConfiguration();
        });

        grid.append(button);
    });

    updateConfiguration();
}

// FAVORITES

let favorites =
    JSON.parse(localStorage.getItem("favorites")) || [];

const favoriteButton =
    document.getElementById("saveFavorite");

function updateFavoriteButton() {
    if (!car) return;

    favoriteButton.textContent =
        favorites.includes(car.id)
            ? "♥ Remove from Favorites"
            : "♡ Add to Favorites";
}

favoriteButton.addEventListener("click", () => {
    if (!car) return;

    if (favorites.includes(car.id)) {
        favorites = favorites.filter(id => id !== car.id);
    } else {
        favorites.push(car.id);
    }

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

    updateFavoriteButton();
});

updateFavoriteButton();

// INQUIRY FORM

const inquiryModal =
    document.getElementById("inquiryModal");

const inquiryBtn =
    document.getElementById("inquiryBtn");

const closeInquiry =
    document.getElementById("closeInquiry");

const inquiryForm =
    document.getElementById("inquiryForm");

inquiryBtn.addEventListener("click", () => {
    if (!car) return;

    const finalPrice =
        document.getElementById("vehiclePrice").textContent;

    document.getElementById("inquiryVehicle").textContent =
        `${car.brand} ${car.name} · ${paintOptions[selectedPaint].name} · ${finalPrice}`;

    inquiryModal.showModal();
});

closeInquiry.addEventListener("click", () => {
    inquiryModal.close();
});

inquiryForm.addEventListener("submit", event => {
    event.preventDefault();

    alert("Demo inquiry completed. No message was sent.");

    inquiryForm.reset();
    inquiryModal.close();
});

// NAVIGATION

document.getElementById("favoritesBtn").onclick = () => {
    location.href = "favorites.html";
};

document.querySelector(".menu-toggle").onclick = () => {
    const open = document
        .querySelector(".nav-links")
        .classList.toggle("active");

    document
        .querySelector(".menu-toggle")
        .setAttribute("aria-expanded", open);
};



// VEHICLE SCROLL ANIMATIONS

const vehicleObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            vehicleObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.1
});

const vehicleRevealElements = document.querySelectorAll(`
    .config-shot,
    .vehicle-details > *,
    .site-footer > *
`);

vehicleRevealElements.forEach(element => {
    element.classList.add("reveal");

    vehicleObserver.observe(element);
});
