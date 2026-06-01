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
    const papers = await response.json();

    const filteredPapers = papers.filter(
        paper => paper.exam.toUpperCase() === exam.toUpperCase()
    );

    const container = document.getElementById("papers-container");

    container.innerHTML = "";

    document.querySelector("h1").innerText =
        exam + " Papers";

    filteredPapers.sort((a, b) => b.year - a.year);

    container.innerHTML = `
        <div class="years-grid">
            ${filteredPapers.map(paper => `
                <button
                    class="year-btn"
                    onclick="openPdf('${paper.pdfUrl}')">
                    ${paper.year}
                </button>
            `).join("")}
        </div>
    `;

} catch (error) {

    console.log(error);

}


}

function openPdf(pdfUrl) {

console.log(pdfUrl);

window.open(pdfUrl, "_blank");

}
