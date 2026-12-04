
const carousel = document.getElementById("carousel");
const cards = document.querySelectorAll(".product-card");

const prev = document.getElementById("prev");
const next = document.getElementById("next");

const currentText = document.getElementById("current");
const progressFill = document.getElementById("progress-fill");

const total = cards.length;

let activeIndex = 0;

// Responsive orbit dimensions
function getOrbitDimensions() {

    const mobile = window.innerWidth < 700;

    return {
        radiusX: Math.min(
            window.innerWidth * (mobile ? 0.39 : 0.40),
            440
        ),

        radiusY: Math.min(
            window.innerHeight * (mobile ? 0.19 : 0.23),
            180
        ),

        depth: mobile ? 170 : 260
    };
}


// Arrange cards around the 3D elliptical ring
function updateCarousel() {

    const { radiusX, radiusY, depth } =
        getOrbitDimensions();

    cards.forEach((card, index) => {

        let offset = index - activeIndex;

        // Circular wrapping
        if (offset > total / 2) {
            offset -= total;
        }

        if (offset < -total / 2) {
            offset += total;
        }

        // Each card occupies 60 degrees
        const angle =
            (offset * 60 + 90) * Math.PI / 180;

        // Elliptical coordinates
        const x = radiusX * Math.cos(angle);

        const y = radiusY * Math.sin(angle);

        const z = depth * Math.sin(angle);

        // Card size according to depth
        const scale =
            0.78 + 0.25 *
            ((Math.sin(angle) + 1) / 2);

        // Side rotation
        const rotateY = -offset * 18;

        // Front/back visibility
        const opacity =
            0.45 + 0.55 *
            ((Math.sin(angle) + 1) / 2);

        card.style.transform = `
            translate(-50%, -50%)
            translate3d(${x}px, ${y}px, ${z}px)
            rotateY(${rotateY}deg)
            scale(${scale})
        `;

        card.style.opacity = opacity;

        card.style.zIndex =
            Math.round(100 + z);

        card.style.filter =
            z < -50 ? "brightness(0.65)" : "brightness(1)";
    });

    // Counter
    currentText.textContent =
        String(activeIndex + 1).padStart(2, "0");

    // Progress indicator
    progressFill.style.width =
        `${((activeIndex + 1) / total) * 100}%`;
}


// Navigation
function nextCard() {
    activeIndex = (activeIndex + 1) % total;
    updateCarousel();
}

function previousCard() {
    activeIndex = (activeIndex - 1 + total) % total;
    updateCarousel();
}

next.addEventListener("click", nextCard);
prev.addEventListener("click", previousCard);


// Click any card to bring it to front
cards.forEach((card, index) => {
    card.addEventListener("click", () => {
        activeIndex = index;
        updateCarousel();
    });
});


// Scroll to rotate
carousel.addEventListener("wheel", (event) => {

    event.preventDefault();

    if (event.deltaY > 0) {
        nextCard();
    } else {
        previousCard();
    }

}, { passive: false });


// Drag to rotate
let startX = 0;
let dragging = false;

carousel.addEventListener("pointerdown", (event) => {
    startX = event.clientX;
    dragging = true;
});

window.addEventListener("pointerup", (event) => {

    if (!dragging) return;

    const difference = event.clientX - startX;

    if (Math.abs(difference) > 40) {

        if (difference < 0) {
            nextCard();
        } else {
            previousCard();
        }
    }

    dragging = false;
});


// Keyboard navigation
window.addEventListener("keydown", (event) => {

    if (event.key === "ArrowRight") nextCard();

    if (event.key === "ArrowLeft") previousCard();

});


// Recalculate on resize
window.addEventListener("resize", updateCarousel);


// Initial render
updateCarousel();
