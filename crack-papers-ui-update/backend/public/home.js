if (localStorage.getItem("isLoggedIn") !== "true") {
window.location.href = "login.html";
}

function logoutUser() {
localStorage.removeItem("isLoggedIn");
window.location.href = "login.html";
}

function toggleDrawer(event) {

    event.stopPropagation();

    document
        .getElementById("drawer")
        .classList
        .toggle("active");

}

function toggleNightMode() {
document.body.classList.toggle("night-mode");
}

function shareApp() {
alert("Share feature coming soon");
}

function rateUs() {
alert("Thank you for rating us!");
}

document.addEventListener("click", function(event) {

    const drawer = document.getElementById("drawer");

    if (
        drawer &&
        !drawer.contains(event.target)
    ) {
        drawer.classList.remove("active");
    }

});

async function showPapers(exam) {

    document.querySelectorAll(".exam-btn")
.forEach(btn=>{
    btn.style.display="none";
});
document.getElementById("back-btn")
.style.display="block";
try {

    const response = await fetch("/api/papers");
    if (!response.ok) {
        throw new Error("Paper request failed with status " + response.status);
    }

    const papers = await response.json();

    const externalPapers = Array.isArray(window.EXTERNAL_PAPERS)
        ? window.EXTERNAL_PAPERS
        : [];
    const allPapers = papers.concat(externalPapers);
    const filteredPapers = allPapers.filter(
        paper => String(paper.exam).toUpperCase() === exam.toUpperCase()
    );

    const container = document.getElementById("papers-container");

    container.innerHTML = "";

    document.querySelector("h1").innerText =
        exam + " Papers";

    filteredPapers.sort((a, b) => b.year - a.year);

    if (!filteredPapers.length) {
        container.innerHTML = '<p class="state-msg">No papers are available for this exam yet.</p>';
        return;
    }

    const papersByYear = new Map();
    filteredPapers.forEach(paper => {
        const year = Number(paper.year);
        if (!papersByYear.has(year)) {
            papersByYear.set(year, []);
        }
        papersByYear.get(year).push(paper);
    });

    const grid = document.createElement("div");
    grid.className = "years-grid";

    Array.from(papersByYear.keys())
        .sort((a, b) => b - a)
        .forEach(year => {
            const yearPapers = papersByYear.get(year);
            yearPapers.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

            const featured = yearPapers[0];
            const featuredUrl = featured.url || featured.pdfUrl;
            const card = document.createElement("div");
            card.className = "year-item";

            const yearLink = document.createElement("a");
            yearLink.className = "year-btn" + (yearPapers.length > 1 ? " has-variants" : "");
            yearLink.href = featuredUrl;
            yearLink.target = "_blank";
            yearLink.rel = "noopener noreferrer";
            yearLink.dataset.year = String(year);
            if (featured.external) {
                yearLink.classList.add("external-paper");
                yearLink.title = "External source: " + (featured.sourceName || "paper provider");
            }
            yearLink.setAttribute(
                "aria-label",
                exam + " " + year + " featured paper: " + (featured.label || "question paper")
            );
            yearLink.appendChild(document.createTextNode(String(year)));

            if (featured.label) {
                const featuredLabel = document.createElement("span");
                featuredLabel.className = "featured-paper-title";
                featuredLabel.textContent = featured.label;
                yearLink.appendChild(featuredLabel);
            }

            card.appendChild(yearLink);

            const variants = yearPapers.slice(1);
            if (variants.length) {
                const variantList = document.createElement("div");
                variantList.className = "paper-variants";
                variantList.setAttribute("aria-label", year + " paper variants");

                variants.forEach(paper => {
                    const link = document.createElement("a");
                    link.className = "paper-link";
                    link.href = paper.url || paper.pdfUrl;
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";
                    link.dataset.year = String(year);
                    link.textContent = paper.label || (exam + " " + year + " paper");
                    if (paper.sourceName) {
                        link.title = "External source: " + paper.sourceName;
                    }
                    variantList.appendChild(link);
                });

                card.appendChild(variantList);
            }

            grid.appendChild(card);
        });

    container.appendChild(grid);

} catch (error) {

    console.error("Could not load exam papers:", error);
    document.getElementById("papers-container").innerHTML =
        '<p class="state-msg" role="alert">Could not load papers. Please try again.</p>';


}


}

function openPdf(pdfUrl) {

console.log(pdfUrl);

window.open(pdfUrl, "_blank");

}
