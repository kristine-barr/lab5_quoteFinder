// Select all links on the results page 
let authorLinks = document.querySelectorAll(".author-link");

// Add a click event to every link 
for (let link of authorLinks) {
    link.addEventListener("click", getAuthorInfo);
}

// Show the id of the clicked link 
async function getAuthorInfo() {

    // Open the Bootstrap modal
    let myModal = new bootstrap.Modal(document.getElementById("authorModal"));
    myModal.show();

    let authorId = this.id;

    let url = `/api/author/${authorId}`;

    let response = await fetch(url);

    let data = await response.json();

    console.log(data);

    let authorInfo = document.querySelector("#authorInfo");

    authorInfo.innerHTML = `
        <h3> ${data[0].firstName} ${data[0].lastName} </h3>

        <p>
            <strong>Profession:</strong>
            ${data[0].profession}
        </p>

        <p>
            <strong>Country:</strong>
            ${data[0].country}
        </p>

        <p>
            <strong>Date of Birth:</strong>
            ${data[0].dob}
        </p>

        <p>
            <strong>Date of Death:</strong>
            ${data[0].dod}
        </p>

        <p>
            <strong>Sex:</strong>
            ${data[0].sex}
        </p>

        <p>
            <strong>Biography:</strong>
            ${data[0].biography}
        </p>

        <img 
            src="${data[0].portrait}"
            alt="${data[0].firstName} ${data[0].lastName}"
            width="150"
        >
    `;
}