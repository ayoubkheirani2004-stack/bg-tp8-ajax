"use strict";



let httpRequest;      // requête AJAX partagée (getPersons / doAfficherPersons)
let persons = [];     // tableau JS des personnes affichées
let lignes = 0;       // nombre de lignes du tableau HTML
let total_points = 0; // somme des points

// Appel de init() (slide 58)
init();

function init() {
    
    getPersons();
}

//  Slide 48 : bouton Actualiser 
function actualiser() {
    // getPersons va récupérer les données du serveur
    getPersons();
}

//  Slide 49 : requête AJAX GET /api/persons
function getPersons() {
    httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = doAfficherPersons;
    httpRequest.send();
}

// Slides 50 et 55 : traitement de la réponse 
function doAfficherPersons() {
    
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

       
        if (httpRequest.status === 200) {

            // Slide 55 : supprimer les lignes existantes 
            const table = document.getElementsByTagName("table")[0];
            const rows = table.getElementsByClassName("row"); // lignes sans l'en-tête
            // HTMLCollection "vivante" : on retire toujours le 1er élément
            while (rows.length > 0) {
                rows[0].remove();
            }
            // Réinitialiser les compteurs
            lignes = 0;
            total_points = 0;

           
            const reponse = httpRequest.responseText;

            //  parser le JSON en tableau JS
            persons = JSON.parse(reponse);

            //parcourir le tableau et mettre à jour le DOM
            for (const person of persons) {
                // 4 paramètres : id, nom, prenom, points (slide 52)
                doInsert(person.id, person.nom, person.prenom, person.points);
            }
        } else {
            // Données non reçues
            alert('Petit soucis');
        }
    }
}

//  Slide 52 : doInsert reçoit maintenant l'id 
function doInsert(id, nom, prenom, points) {
    lignes++;
    // num = lignes;  (n'est plus utile : on affiche l'id de la BD)
    total_points = total_points + points;
    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}

// Création d'une ligne <tr class="row"> dans le tableau HTML
function doInsertRowTable(num, nom, prenom, points) {
    const table = document.getElementsByTagName("table")[0];
    const row = document.createElement("tr");
    row.setAttribute("class", "row");

    const col1 = document.createElement("td");
    const col2 = document.createElement("td");
    const col3 = document.createElement("td");
    const col4 = document.createElement("td");
    const col5 = document.createElement("td");

    col1.innerText = num;
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    // Case à cocher de sélection
    const chk = document.createElement("input");
    chk.setAttribute("type", "checkbox");
    col5.append(chk);

    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");

    row.append(col1);
    row.append(col2);
    row.append(col3);
    row.append(col4);
    row.append(col5);

    table.append(row);
}

// Mise à jour du résumé (nombre de lignes, total des points)
function update_summary() {
    document.getElementById("p1").innerText = lignes + " ligne(s)";
    document.getElementById("p3").innerText = "Total point(s)= " + total_points;
}

//  Slides 61 à 63 : bouton Ajouter (POST AJAX) 
function doNewData() {
    const elt_nom = document.getElementById("form_nom");
    const elt_prenom = document.getElementById("form_prenom");
    const elt_points = document.getElementById("form_points");

    const nom = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    if (nom == "" || prenom == "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
    } else {
        const req = new XMLHttpRequest();
        req.open("POST", "/api/persons");
        // Type de contenu : formulaire 
        req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Fonction anonyme attachée à onreadystatechange (slide 63)
        req.onreadystatechange = function () {
            if (req.readyState === 4 && req.status === 201) {
                const resp = JSON.parse(req.response);
                
                const id = resp[0]["id"];
                doInsert(id, nom, prenom, points);
                persons.push({id, nom, prenom, points});
            }
        };

        const data = "valNom=" + encodeURIComponent(nom)
                   + "&valPrenom=" + encodeURIComponent(prenom)
                   + "&valPoints=" + points;
        req.send(data);

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}

//  Slide 67 : bouton Console Tableau 
function consoleTableau() {
    console.log(persons);
}

// Slides 70-71 : bouton Supprimer
function deleteRow() {
    if (confirm('Voulez-vous vraiment supprimer les lignes ?')) {
        const table = document.getElementsByTagName("table")[0];
        const rows = table.getElementsByClassName("row");
        let i = 0;
        while (i < rows.length) {
            
            if (rows[i].childNodes[4].firstChild.checked) {
                total_points = total_points - parseInt(rows[i].childNodes[3].innerText);

                // Récupérer la valeur de la première colonne (id)
                const id = parseInt(rows[i].firstChild.innerText);
                deletePerson(id); // logique AJAX dans deletePerson(id)

                rows[i].remove();
                persons.splice(i, 1);
                i--;
                lignes--;
            }
            i++;
        }
        alert("Ligne(s) supprimée(s) avec succès !");
        update_summary();
    }
}

// Requête AJAX DELETE /api/persons/<id> (slide 70)
function deletePerson(id) {
    const req = new XMLHttpRequest();
    req.open('DELETE', '/api/persons/' + id);
    req.send();
}

// Slide 77 : clic sur le bouton Edit d'une ligne 
function editRow(btnEdit) {
    
    document.getElementById("form_edit_container").hidden = false;
    document.getElementById("form_container").hidden = true;

    
    const tr = btnEdit.parentNode.parentNode;

    // Récupérer les colonnes en naviguant dans les childNodes
    const td_id = tr.childNodes[0];
    const td_nom = tr.childNodes[1];
    const td_prenom = tr.childNodes[2];
    const td_points = tr.childNodes[3];

    // Récupérer les champs du formulaire d'édition
    const elt_id = document.getElementById("form_edit_id");
    const elt_nom = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Remplir le formulaire avec les valeurs de la ligne
    elt_id.value = td_id.innerText;
    elt_nom.value = td_nom.innerText;
    elt_prenom.value = td_prenom.innerText;
    elt_points.value = td_points.innerText;
}

//  Slide 80 : bouton Annule
function annulerEdit() {
    document.getElementById("form_edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
}

//Slide 83 : bouton Edit du formulaire 
function doEditData() {
    // Récupérer les champs du formulaire d'édition
    const elt_id = document.getElementById("form_edit_id");
    const elt_nom = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Récupérer leur valeur
    const id = elt_id.value;
    const nom = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    if (nom == "" || prenom == "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
    } else {
        // Envoyer la requête PUT avec les valeurs récupérées (AJAX)
        const req = new XMLHttpRequest();
        req.open("PUT", "/api/persons/" + id);
        req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Une fois la requête terminée, on recharge les données (actualiser)
        req.onreadystatechange = function () {
            if (req.readyState === 4) {
                actualiser();
            }
        };

        const data = "valNom=" + encodeURIComponent(nom)
                   + "&valPrenom=" + encodeURIComponent(prenom)
                   + "&valPoints=" + points;
        req.send(data);

        elt_id.value = "";
        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";

        // Masquer à nouveau le formulaire d'édition, réafficher celui d'ajout
        annulerEdit();
    }
}