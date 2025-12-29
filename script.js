class API{
    static #requestEndPoint = "./api/user.php";
    static search = "";
    static filterBy = "";

    /**
     *  Send getting records to the server
     *  @param {integer} userID 
     *  @returns {Promise<object|false>} 
     */
    static async getData(userID = null){
        let params = new URLSearchParams();

        if (userID){
            params.set("user_id", userID);
        }
        else{
            if (this.search !== ""){
                params.set("search", this.search);
            }
            if (this.filterBy !== ""){
                params.set("filter_by", this.filterBy);
            }
        }

        let responseObj = await this.sendRequest({ method: "GET" }, (params.toString() !== "" ? `?${params.toString()}` : ""));

        if (responseObj == false){
            return false;
        }

        return responseObj.data;
    }

    /**
     *  Send insertion request to the server
     *  @param {object} data 
     *  @returns {Promise<boolean>} 
     */
    static async insertData(data){
        let responseObj = await this.sendRequest({
            method: "POST",
            body: JSON.stringify(data),
            headers: {"Content-Type": "application/json"}
        });

        if (responseObj == false){
            return false;
        }
        
        setMessage(responseObj.message, (responseObj.status ? "green" : "red"));

        return responseObj.status;
    }

    /**
     *  Send update request to the server
     *  @param {object} data 
     *  @param {integer} whereID 
     *  @returns {Promise<boolean>} 
     */
    static async updateData(data, whereID){
        let responseObj = await this.sendRequest({
            method: "PUT",
            body: JSON.stringify(data),
            headers: {"Content-Type": "application/json"}
        }, `?update_id=${whereID}`);

        if (responseObj === false){
            return false;
        }

        setMessage(responseObj.message, "green");

        return responseObj.status;
    }

    /**
     *  Send delete request to the server
     *  @param {integer} whereID 
     */
    static async deleteData(whereID){
        let responseObj = await this.sendRequest({ method: "DELETE" }, `?delete_id=${whereID}`);

        if (responseObj === false){
            return false;
        }

        setMessage(responseObj.message, (responseObj.status ? "green" : "red"));

        return responseObj.status;
    }

    /**
     *  Send fetch request to the server
     *  @param {object} options
     *  @param {string} queryString
     *  @returns {Promise<object|false>}
     */
    static async sendRequest(options = {}, queryString = ""){
        let response = await fetch(this.#requestEndPoint + queryString, options);

        if (!response.ok){
            setMessage("Request Failed", "red");
            return false;
        }
        
        // assume that server always return JSON data
        return await response.json();
    }
}


let addModal = document.querySelector("#addModal");
let hideAddModal = document.querySelector("#hideAddModal");

let editModal = document.querySelector("#editModal");
let hideEditModal = document.querySelector("#hideEditModal");

let addName = document.querySelector("#addName");
let addEmail = document.querySelector("#addEmail");
let addPosition = document.querySelector("#addPosition");
let addStatus = document.querySelector("#addStatus");

let editName = document.querySelector("#editName");
let editEmail = document.querySelector("#editEmail");
let editPosition = document.querySelector("#editPosition");
let editStatus = document.querySelector("#editStatus");

let addBtn = document.querySelector("#addBtn");
disabledBtn(addBtn);

let editBtn = document.querySelector("#editBtn");
disabledBtn(editBtn);

let addUserBtn = document.querySelector("#addUserBtn");
let search = document.querySelector("#search");
let filter = document.querySelector("#filter");

let tableBody = document.querySelector("table tbody");

const DEBOUNCING_TIME = 500;


/**
 *  -------------------------------------------------------------------------------------------------
 *                  Event Listeners Handling
 *  -------------------------------------------------------------------------------------------------
 */

window.addEventListener("load", async function (){
    let newURL = new URL(this.location.href);
    let searchParam = newURL.searchParams.get("search") || "";
    let filterParam = newURL.searchParams.get("filter_by") || "";

    API.search = searchParam;
    API.filterBy = filterParam;
    search.value = searchParam;
    filter.value = filterParam;
    
    displayData(await API.getData());
});

let debounceTimer;

search.addEventListener("input", function (){
    sanitizeInput(this);
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(async () => {
        API.search = this.value;
        
        let urlParams = new URL(window.location.href);

        if (this.value !== ""){
            urlParams.searchParams.set("search", this.value);
        }
        else{
            urlParams.searchParams.delete("search");
        }

        history.replaceState(null, "", urlParams.toString());

        displayData(await API.getData());
    }, DEBOUNCING_TIME);
});


filter.addEventListener("input", function (){
    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(async () => {
        API.filterBy = this.value;

        let urlParams = new URL(window.location.href);

        if (this.value !== ""){
            urlParams.searchParams.set("filter_by", this.value);
        }
        else{
            urlParams.searchParams.delete("filter_by");
        }

        history.replaceState(null, "", urlParams.toString());

        displayData(await API.getData());

    }, DEBOUNCING_TIME);
});

/**
 *  For add Modal
 */

addUserBtn.addEventListener("click", function (){
    showElement(addModal);
    addName.focus();
});

hideAddModal.addEventListener("click", function (){
    hideElement(addModal);
});

addName.addEventListener("input", function (){ 
    sanitizeInput(this, true);
    checkFieldsAndEnableBtn(addBtn, this, addEmail, addPosition, addStatus);
});

addEmail.addEventListener("input", function (){
    sanitizeInput(this, false);
    checkFieldsAndEnableBtn(addBtn, this, addName, addPosition, addStatus);
});

addPosition.addEventListener("input", function (){
    sanitizeInput(this);
    checkFieldsAndEnableBtn(addBtn, this, addName, addEmail, addStatus);
});

addStatus.addEventListener("input", function (){
    sanitizeInput(this);
    checkFieldsAndEnableBtn(addBtn, this, addName, addEmail, addPosition);
});


addBtn.addEventListener("click", async function (){
    await API.insertData({
        "name": addName.value,
        "email": addEmail.value,
        "position": addPosition.value,
        "status": addStatus.value
    });

    displayData(await API.getData());

    addName.value = "";
    addEmail.value = "";
    addPosition.value = "";
    addStatus.value = "";

    hideElement(addModal);
});


/**
 *  For edit Modal
 */

let update_user_id;
let delete_user_id;

tableBody.addEventListener("click", async function (e){
    let action = e.target.dataset.action;

    if (action === "add"){
        showElement(addModal);
        addName.focus();
    }
    else if (action === "edit"){
        update_user_id = e.target.closest('tr').dataset.id;
        let userData = await API.getData(update_user_id);

        if (userData.total > 0){
            user = userData.users[0];
            editName.value = user.name;
            editEmail.value = user.email;
            editPosition.value = user.position_id;
            editStatus.value = user.status;

            showElement(editModal);
            editName.focus();
            checkFieldsAndEnableBtn(editBtn, editName, editEmail, editPosition, editStatus);
        }
        else{
            setMessage("User not exists", "red");
        }
    }
    else if (action === "delete"){
        delete_user_id = e.target.closest("tr").dataset.id;
        let userData = await API.getData(delete_user_id);

        if (userData.total > 0){
            if (confirm("Are you sure you want to delete this record?")){
                await API.deleteData(delete_user_id);
                displayData(await API.getData());
            }
        }
        else{
            setMessage("User not exists", "red");
        }
    }
});

hideEditModal.addEventListener("click", function (){
    hideElement(editModal);
});

editName.addEventListener("input", function (){ 
    sanitizeInput(this, true);
    checkFieldsAndEnableBtn(editBtn, this, editEmail, editPosition, editStatus);
});

editEmail.addEventListener("input", function (){
    sanitizeInput(this, false);
    checkFieldsAndEnableBtn(editBtn, this, editName, editPosition, editStatus);
});

editPosition.addEventListener("input", function (){
    sanitizeInput(this);
    checkFieldsAndEnableBtn(editBtn, this, editName, editEmail, editStatus);
});

editStatus.addEventListener("input", function (){
    sanitizeInput(this);
    checkFieldsAndEnableBtn(editBtn, this, editName, editEmail, editPosition);
});

editBtn.addEventListener("click", async function (){
    if (update_user_id){
        await API.updateData({
            name: editName.value,
            email: editEmail.value,
            position: editPosition.value,
            status: editStatus.value
        }, update_user_id);

        displayData(await API.getData());
    }

    editName.value = "";
    editEmail.value = "";
    editPosition.value = "";
    editStatus.value = "";

    hideElement(editModal);
});

/**
 * ---------------------------------------------------------------------------------------------------
 *                  Helper Functions
 * ---------------------------------------------------------------------------------------------------
 */

function showElement(node){
    node.classList.add("show");
    node.classList.remove("hide");
}

function hideElement(node){
    node.classList.add("hide");
    node.classList.remove("show");
}

function enableBtn(btnNode){
    btnNode.disabled = false;
    btnNode.classList.remove("disabled:opacity-70", "disabled:cursor-default");
}

function disabledBtn(btnNode){
    btnNode.disabled = true;
    btnNode.classList.add("disabled:opacity-70", "disabled:cursor-default");
}

function sanitizeInput(inputNode, hasSpace = true) {
    if (hasSpace){
        inputNode.value = inputNode.value.replace(/^[\s]+/, "");
        inputNode.value = inputNode.value.replace(/[\s]{2,}/, " ");
    }
    else{
        inputNode.value = inputNode.value.replace(/[\s]+/, "");
    }
}

function checkFieldsAndEnableBtn(btnNode, ...inputNodes){
    let enables = [];

    inputNodes.forEach((inputNode) => {
        enables.push(inputNode.value !== "");
    });

    enables.includes(false) ? disabledBtn(btnNode) : enableBtn(btnNode);
}

function setMessage(message, type = "green", duration = 3000){
    let msgNode = document.querySelector("#message");
    showElement(msgNode);

    msgNode.textContent = message;
    msgNode.classList.add(`bg-${type.toLowerCase()}-500`);
    
    setTimeout(() => {
        hideElement(msgNode);
        msgNode.textContent = "";
        msgNode.classList.remove(`bg-${type.toLowerCase()}-500`);
        
    }, duration);
}


/**
 *  Display data on screen
 *  @param {object|false} data 
 */
function displayData(data){
    if (data === false || typeof data !== "object"){
        return;
    }

    if (data.total > 0){
        tableBody.innerHTML = "";

        data.users.forEach(function (user){
            tableBody.innerHTML += `
                <tr class="border-b border-zinc-200 text-center" data-id="${user.id}">
                    <td class="py-4 px-1 sticky left-0 bg-white">${user.id}</td>
                    <td class="py-4 px-1">${user.name}</td>
                    <td class="py-4 px-1">${user.email}</td>
                    <td class="py-4 px-1">${user.position}</td>
                    <td class="py-4 px-1">
                        <div class="badge py-1 px-2 uppercase text-xs font-semibold tracking-wide inline rounded-lg 
                            ${user.status.toLowerCase() == 'active' ? 'bg-green-200 text-green-700' : 'bg-red-200 text-red-700'}
                        ">
                            ${user.status}
                        </div>
                    </td>
                    <td class="py-4 px-1 w-35">
                        <div>
                            <button data-action="edit" class="px-2 py-1 mx-1 rounded bg-slate-700 hover:bg-slate-600 cursor-pointer text-white text-xs md:text-sm">
                                Edit
                            </button>
                            <button data-action="delete" class="px-2 py-1 mx-1 rounded bg-red-700 hover:bg-red-600 cursor-pointer text-white text-xs md:text-sm">
                                Delete
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
    }
    else{
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="w-full py-18 space-y-6">
                    <h3 class="text-center font-extralight text-xl sm:text-2xl md:text-3xl">
                        No record found
                    </h3>
                    <button data-action="add" 
                        class="text-sm mx-auto block px-3 py-2 rounded bg-slate-800 text-white cursor-pointer hover:bg-slate-700 transition"
                    >Add User</button>
                </td>
            </tr>
        `;
    }
}