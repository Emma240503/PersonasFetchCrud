var personas = new Array();
var editingId = null;

function setPersonas(ps) {
    personas = ps;
    renderList(personas)
}

var persona = {cedula: '', nombre: '', sexo: ''};

function setPersona(p) {
    persona = p;
    editingId = p._id || null;
    document.getElementById("registrar").value = editingId ? "Actualizar" : "Registrar";
    renderEdit(persona)
}

var backend = "https://crudcrud.com/api/aba2239270114573b2ba345bd926d392";

function loaded() {
    document.getElementById("registrar").addEventListener("click", handleSave)
    document.getElementById("limpiar").addEventListener("click", handleClear)
    handleList();
}

function handleList() {
    const request = new Request(backend + '/personas', {method: 'GET', headers: {}});
    (async () => {
        const response = await fetch(request);
        if (!response.ok) {
            alert("Error: " + response.status);
            return;
        }
        const personas = await response.json();
        setPersonas(personas);
    })();
}

function handleEdit(persona) {
    const request = new Request(backend + '/personas/' + persona._id, {method: 'GET', headers: {}});
    (async () => {
        const response = await fetch(request);
        if (!response.ok) { alert("Error: " + response.status); return; }
        const persona = await response.json();
        setPersona(persona);
    })();
}

function handleSave() {
    if (!validate()) return;
    var data = {
        cedula: document.getElementById("cedula").value,
        nombre: document.getElementById("nombre").value,
        sexo: document.querySelector("input[name='sexo']:checked").value
    };

    if (editingId) {
        let request = new Request(backend + '/personas/' + editingId, {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });
        (async () => {
            const response = await fetch(request);
            if (!response.ok) { alert("Error: " + response.status); return; }
            setPersona({cedula: '', nombre: '', sexo: ''});
            handleList();
        })();
    } else {
        let request = new Request(backend + '/personas', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });
        (async () => {
            const response = await fetch(request);
            if (!response.ok) { alert("Error: " + response.status); return; }
            setPersona({cedula: '', nombre: '', sexo: ''});
            handleList();
        })();
    }
}

function handleClear() {
    setPersona({cedula: '', nombre: '', sexo: ''});
}

function handleDelete(persona) {
    if (!confirm("¿Eliminar a " + persona.nombre + "?")) return;
    const request = new Request(backend + '/personas/' + persona._id, {method: 'DELETE', headers: {}});
    (async () => {
        const response = await fetch(request);
        if (!response.ok) { alert("Error: " + response.status); return; }
        handleList();
    })();
}

function validate() {
    var cedula = document.getElementById("cedula");
    var nombre = document.getElementById("nombre");
    var sexoMasc = document.getElementById("sexoMasc");
    var sexoFem = document.getElementById("sexoFem");
    var error = false;

    cedula.classList.remove("invalid");
    if (cedula.value.length == 0) {
        cedula.classList.add("invalid");
        error = true;
    }
    if (personas.some(p => p.cedula == cedula.value && p._id !== editingId)) {
        cedula.classList.add("invalid");
        error = true;
    }

    nombre.classList.remove("invalid");
    if (nombre.value.length == 0) {
        nombre.classList.add("invalid");
        error = true;
    }

    sexoMasc.classList.remove("invalid");
    sexoFem.classList.remove("invalid");
    if ((!sexoMasc.checked) && (!sexoFem.checked)) {
        sexoMasc.classList.add("invalid");
        sexoFem.classList.add("invalid");
        error = true;
    }

    return !error;
}

function renderList(personas) {
    var listado = document.getElementById("listado");
    listado.replaceChildren(...personas.map(p => renderItem(p)));
}

function renderItem(persona) {
    var tr = document.createElement("tr");
    var cedulaTd = document.createElement("td");
    cedulaTd.appendChild(document.createTextNode(persona.cedula));
    var nombreTd = document.createElement("td");
    nombreTd.appendChild(document.createTextNode(persona.nombre));
    var sexoImg = document.createElement("img");
    sexoImg.setAttribute("src", "images/" + persona.sexo + ".png");
    sexoImg.setAttribute("class", "icon");
    var sexoTd = document.createElement("td");
    sexoTd.appendChild(sexoImg);
    var editImg = document.createElement("img");
    editImg.setAttribute("src", "images/edit.png");
    var editTd = document.createElement("td");
    editTd.appendChild(editImg);
    editTd.style.cursor = "pointer";
    editTd.addEventListener("click", (ev) => {handleEdit(persona);});
    var deleteImg = document.createElement("img");
    deleteImg.setAttribute("src", "images/delete.png");
    var deleteTd = document.createElement("td");
    deleteTd.appendChild(deleteImg);
    deleteTd.style.cursor = "pointer";
    deleteTd.addEventListener("click", (ev) => {handleDelete(persona);});
    tr.append(cedulaTd, nombreTd, sexoTd, editTd, deleteTd);
    return tr;
}

function renderEdit(persona) {
    document.getElementById("cedula").value = persona.cedula;
    document.getElementById("cedula").classList.remove('invalid');
    document.getElementById("nombre").value = persona.nombre;
    document.getElementById("nombre").classList.remove('invalid');
    document.querySelectorAll("input[name='sexo']").forEach(rb => rb.checked = false);
    let sexo = document.querySelector("input[name='sexo'][value='" + persona.sexo + "']");
    sexo && (sexo.checked = true);
    document.querySelectorAll("input[name='sexo']").forEach(rb => rb.classList.remove('invalid'));
}

document.addEventListener("DOMContentLoaded", ev => loaded());
