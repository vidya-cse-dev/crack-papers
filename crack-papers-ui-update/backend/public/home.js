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

    const filteredPapers = papers.filter(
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

    const grid = document.createElement("div");
    grid.className = "years-grid";

    filteredPapers.forEach(paper => {
        const link = document.createElement("a");
        link.className = "year-btn";
        link.href = paper.pdfUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = String(paper.year);
        grid.appendChild(link);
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
