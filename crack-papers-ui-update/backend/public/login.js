async function loginUser(){

    const email =
    document.getElementById("email").value;

    const password =
    document.getElementById("password").value;

    const response = await fetch(
        "/api/auth/login",
        {
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({
                email,
                password
            })
        }
    );

    const data = await response.json();

    alert(data.message);

    if(response.ok){

        localStorage.setItem(
            "isLoggedIn",
            "true"
        );

        window.location.href =
        "home.html";

    }

}